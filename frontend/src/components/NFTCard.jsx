import { useState, useEffect } from 'react'
import { Contract } from 'ethers'
import MARKETPLACE_ABI from '../abi/ZubeMarketplace.json'
import ZUBENFT_ABI from '../abi/ZubeNFT.json'

const MARKETPLACE_CONTRACT = import.meta.env.VITE_MARKETPLACE_ADDRESS
const NFT_CONTRACT = import.meta.env.VITE_NFT_ADDRESS

export default function NFTCard({ listing, account, signer, onPurchase }) {
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState(null)
  const [nftName, setNftName] = useState(null)

  // Fetch NFT metadata and image
  useEffect(() => {
    const fetchNFTMetadata = async () => {
      try {
        // Create a provider from window.ethereum
        const provider = new (await import('ethers')).BrowserProvider(window.ethereum)
        const contract = new Contract(NFT_CONTRACT, ZUBENFT_ABI, provider)
        
        // Get token URI
        const tokenURI = await contract.tokenURI(listing.tokenId)
        console.log('Token URI:', tokenURI)
        
        // Fetch metadata from IPFS
        const response = await fetch(tokenURI)
        const metadata = await response.json()
        console.log('NFT Metadata:', metadata)
        
        setNftName(metadata.name || `NFT #${listing.tokenId}`)
        setImage(metadata.image)
      } catch (error) {
        console.error('Error fetching NFT metadata:', error)
        setNftName(`NFT #${listing.tokenId}`)
      }
    }

    fetchNFTMetadata()
  }, [listing.tokenId])

  const handleBuy = async () => {
    try {
      setLoading(true)

      const { BrowserProvider, Interface, toBeHex } = await import('ethers')
      const provider = new BrowserProvider(window.ethereum)
      
      // Get signer's address
      const signerAddress = await signer.getAddress()
      console.log('Buyer address:', signerAddress)
      console.log('NFT Token ID:', listing.tokenId)
      console.log('NFT Seller:', listing.seller)
      console.log('NFT Price (wei):', listing.price)
      console.log('NFT Price (ETH):', (parseFloat(listing.price) / 1e18).toFixed(4))
      
      // Check balance
      const balance = await provider.getBalance(signerAddress)
      console.log('Wallet balance (wei):', balance.toString())
      console.log('Wallet balance (ETH):', (parseFloat(balance.toString()) / 1e18).toFixed(4))
      
      const priceRequired = BigInt(listing.price)
      
      // Gas estimate for NFT purchase (typically 0.002-0.005 ETH)
      const gasEstimate = BigInt('5000000000000000') // ~0.005 ETH buffer
      const totalRequired = priceRequired + gasEstimate
      
      if (balance < totalRequired) {
        const balanceInEth = (parseFloat(balance.toString()) / 1e18).toFixed(4)
        const priceInEth = (parseFloat(listing.price) / 1e18).toFixed(4)
        const gasInEth = (parseFloat(gasEstimate.toString()) / 1e18).toFixed(4)
        const totalInEth = (parseFloat(totalRequired.toString()) / 1e18).toFixed(4)
        throw new Error(`Insufficient balance!\n\nYour balance: ${balanceInEth} ETH\nNFT Price: ${priceInEth} ETH\nGas fee estimate: ${gasInEth} ETH\nTotal needed: ${totalInEth} ETH\n\nPlease add more ETH to your wallet.`)
      }

      console.log('Balance check passed. Proceeding with purchase...')
      console.log('Marketplace contract:', MARKETPLACE_CONTRACT)

      // Manually encode the function data (like Remix does)
      const iface = new Interface(MARKETPLACE_ABI)
      const data = iface.encodeFunctionData('buyNFT', [toBeHex(BigInt(listing.tokenId))])
      console.log('Encoded function data:', data)

      // Use tokenId instead of id
      console.log('Calling buyNFT with tokenId:', listing.tokenId, 'and value:', listing.price)
      console.log('Value being sent:', listing.price, 'wei (', (parseFloat(listing.price) / 1e18).toFixed(4), 'ETH)')
      
      // Send transaction using raw MetaMask provider API (exactly like Remix)
      // This bypasses any ethers.js encoding issues
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: signerAddress,
          to: MARKETPLACE_CONTRACT,
          data: data,
          value: toBeHex(BigInt(listing.price)),
          gas: '0x' + (3000000).toString(16),
        }],
      })
      
      console.log('Transaction sent (raw MetaMask):', txHash)
      
      // Wait for the transaction to be confirmed
      const receipt = await provider.waitForTransaction(txHash)
      console.log('Transaction receipt:', receipt)
      console.log('Receipt status:', receipt?.status)
      
      // Check if transaction actually succeeded on-chain
      if (!receipt || receipt.status === 0) {
        throw new Error('Transaction reverted on-chain. The NFT may no longer be available for purchase, or there may be an issue with the marketplace contract.')
      }
      
      alert('✅ NFT purchased successfully!')
      onPurchase()
    } catch (error) {
      console.error('Purchase error full object:', error)
      console.error('Purchase error message:', error.message)
      console.error('Purchase error code:', error.code)
      console.error('Purchase error data:', error.data)
      console.error('Purchase error reason:', error.reason)
      
      let errorMessage = error.message
      
      // Parse specific errors
      if (error.message && error.message.includes('CALL_EXCEPTION')) {
        // Try to extract the actual revert reason
        let detailMessage = 'unknown reason'
        if (error.reason) {
          detailMessage = error.reason
        } else if (error.data) {
          detailMessage = error.data
        }
        errorMessage = `Transaction failed (${detailMessage}).\n\nPossible reasons:\n1. The NFT is no longer available (already sold or delisted)\n2. Insufficient ETH balance (including gas fees)\n3. Network issue - try refreshing\n\nMake sure:\n✓ You have enough ETH (0.005 + 0.005 gas = 0.010 minimum)\n✓ The NFT is still listed in the Marketplace\n✓ You're on Sepolia testnet\n✓ You switched to the correct wallet in MetaMask`
      } else if (error.message && error.message.includes('Insufficient balance')) {
        errorMessage = error.message
      } else if (error.message && error.message.includes('user rejected')) {
        errorMessage = 'Transaction cancelled by user.'
      } else if (error.code === 4001) {
        errorMessage = 'Transaction rejected by user.'
      }
      
      alert('❌ Purchase failed:\n\n' + errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDelist = async () => {
    if (!window.confirm('Are you sure you want to delist this NFT? You will be able to list it or another NFT again.')) {
      return
    }

    try {
      setLoading(true)

      const contract = new Contract(MARKETPLACE_CONTRACT, MARKETPLACE_ABI, signer)

      const tx = await contract.delistNFT(listing.tokenId)
      await tx.wait()
      alert('✅ NFT delisted successfully! You can now list another NFT.')
      onPurchase()
    } catch (error) {
      console.error('Delist error:', error)
      alert('❌ Delist failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const priceInEth = (parseFloat(listing.price) / 1e18).toFixed(4)
  const isOwner = listing.seller.toLowerCase() === account.toLowerCase()

  return (
    <div className="group h-full">
      {/* Card with hover glow effect */}
      <div className="relative h-full flex flex-col bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-purple-500/20 shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 hover:border-purple-500/60 group-hover:scale-105">
        
        {/* Glow effect on hover */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500 -z-10"></div>
        
        {/* Image Section - with proper aspect ratio */}
        <div className="aspect-square bg-gradient-to-br from-purple-600/10 via-pink-600/10 to-blue-600/10 flex items-center justify-center relative overflow-hidden flex-shrink-0">
          {image ? (
            <img 
              src={image} 
              alt={nftName} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          ) : (
            <div className="text-center space-y-4">
              <div className="animate-pulse text-6xl">🖼️</div>
              <p className="text-slate-400 text-sm">Loading image...</p>
            </div>
          )}
        </div>

        {/* Content Section - with better spacing */}
        <div className="p-6 space-y-6 flex-1 flex flex-col">
          
          {/* Title */}
          <div className="space-y-3">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">NFT Name</p>
            <h3 className="text-xl font-bold text-white line-clamp-2 leading-tight">
              {nftName || `NFT #${listing.tokenId}`}
            </h3>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-transparent"></div>

          {/* Token ID */}
          <div className="space-y-2">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Token ID</p>
            <p className="text-lg font-mono font-bold text-purple-300">#{listing.tokenId}</p>
          </div>

          {/* Seller Info */}
          <div className="space-y-2">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Seller</p>
            <p className="text-sm font-mono text-slate-300">{listing.seller.substring(0, 6)}...{listing.seller.substring(38)}</p>
          </div>

          {/* Price - prominent */}
          <div className="space-y-2 pt-2">
            <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Price</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                {priceInEth}
              </p>
              <p className="text-slate-400 font-bold text-base mb-1">ETH</p>
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1"></div>

          {/* Action Button - at bottom */}
          <div className="pt-4">
            {isOwner ? (
              <button
                onClick={handleDelist}
                disabled={loading}
                className="w-full relative group/btn overflow-hidden rounded-2xl py-5 px-6 font-bold text-white text-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-red-500/50"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-orange-600 to-red-600 group-hover/btn:scale-110 transition-transform duration-300"></div>
                <span className="relative flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Delisting...
                    </>
                  ) : (
                    <>
                      🗑️ Delist NFT
                    </>
                  )}
                </span>
              </button>
            ) : (
              <button
                onClick={handleBuy}
                disabled={loading}
                className="w-full relative group/btn overflow-hidden rounded-2xl py-5 px-6 font-bold text-white text-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-pink-500/50"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 group-hover/btn:scale-110 transition-transform duration-300"></div>
                <span className="relative flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      🛍️ Buy Now
                    </>
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
