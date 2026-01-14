import { useState } from 'react'
import { Contract } from 'ethers'
import MARKETPLACE_ABI from '../abi/ZubeMarketplace.json'
import ZUBENFT_ABI from '../abi/ZubeNFT.json'

const MARKETPLACE_CONTRACT = import.meta.env.VITE_MARKETPLACE_ADDRESS
const NFT_CONTRACT = import.meta.env.VITE_NFT_ADDRESS

export default function ListNFT({ signer, account }) {
  const [tokenId, setTokenId] = useState('')
  const [price, setPrice] = useState('')
  const [loading, setLoading] = useState(false)

  const handleList = async (e) => {
    e.preventDefault()
    if (!tokenId || !price) {
      alert('Please fill in all fields')
      return
    }

    try {
      setLoading(true)

      const priceWei = BigInt(Math.floor(parseFloat(price) * 1e18))

      // Step 1: Approve marketplace to transfer the NFT
      console.log('Step 1: Approving marketplace to transfer NFT...')
      const nftContract = new Contract(NFT_CONTRACT, ZUBENFT_ABI, signer)
      const approveTx = await nftContract.approve(MARKETPLACE_CONTRACT, tokenId)
      console.log('Approval transaction sent:', approveTx.hash)
      await approveTx.wait()
      console.log('Approval confirmed!')

      // Step 2: List the NFT
      console.log('Step 2: Listing NFT on marketplace...')
      const marketplaceContract = new Contract(MARKETPLACE_CONTRACT, MARKETPLACE_ABI, signer)
      const listTx = await marketplaceContract.listNFT(tokenId, priceWei)
      console.log('List transaction sent:', listTx.hash)
      await listTx.wait()
      console.log('NFT listed successfully!')

      alert('✅ NFT listed successfully!\n\nYour NFT is now available in the marketplace for other users to purchase.')
      setTokenId('')
      setPrice('')
    } catch (error) {
      console.error('List error:', error)
      
      let errorMessage = error.message
      
      // Parse specific contract errors
      if (error.message && error.message.includes('Only one active listing allowed')) {
        errorMessage = '⚠️ You already have an active listing!\n\nThe marketplace allows only ONE active listing per seller at a time.\n\n👉 Solution:\n1. Go to the Marketplace\n2. Find your current listing\n3. Click the "🗑️ Delist NFT" button to remove it\n4. Then you can list this NFT or a different one'
      } else if (error.message && error.message.includes('Not the owner')) {
        errorMessage = '❌ You do not own this NFT.\n\nPlease check:\n- The Token ID is correct\n- You own this NFT in this wallet\n- You connected with the right MetaMask account'
      } else if (error.message && error.message.includes('Already listed')) {
        errorMessage = '⚠️ This NFT is already listed for sale.\n\nYou need to delist it first before listing again with a new price.'
      } else if (error.message && error.message.includes('ERC721InsufficientApproval')) {
        errorMessage = '❌ Approval failed.\n\nThe marketplace does not have permission to transfer your NFT.\n\nThis sometimes happens if the approval transaction failed. Try listing again - the approval step will retry.'
      } else if (error.message && error.message.includes('execution reverted')) {
        errorMessage = 'Smart contract error: ' + error.message.split('reason=')[1]?.split(',')[0]?.replace(/"/g, '') || 'Contract transaction failed'
      }
      
      alert('❌ Listing failed:\n\n' + errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-28 border border-purple-500/30 space-y-10">
        <div className="flex items-center gap-6 mb-8">
          <span className="text-7xl">📤</span>
          <h2 className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">List Your NFT</h2>
        </div>

        <form onSubmit={handleList} className="space-y-10">
          <div className="space-y-6">
            <label className="block text-purple-300 font-bold text-xl">Token ID</label>
            <div className="relative">
              <input
                type="number"
                placeholder="Enter the ID of your NFT (e.g., 1, 2, 3)"
                value={tokenId}
                onChange={(e) => setTokenId(e.target.value)}
                className="w-full px-6 py-5 bg-slate-900/50 border-2 border-purple-500/30 text-white placeholder-slate-500 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition text-lg"
              />
              <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-slate-500 text-xl">#</span>
            </div>
            <p className="text-slate-400 text-base">You can find this in your wallet or the mint transaction</p>
          </div>

          <div className="space-y-6">
            <label className="block text-purple-300 font-bold text-xl">Price (ETH)</label>
            <div className="relative">
              <input
                type="number"
                step="0.001"
                min="0"
                placeholder="0.5"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-6 py-5 bg-slate-900/50 border-2 border-purple-500/30 text-white placeholder-slate-500 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition text-lg"
              />
              <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-slate-400 font-bold text-lg">ETH</span>
            </div>
            <p className="text-slate-400 text-base">Set the price in ETH (decimal values like 0.5 are supported)</p>
          </div>

          <div className="bg-purple-900/30 border border-purple-500/30 rounded-2xl p-6 mt-8">
            <p className="text-slate-300 text-lg">
              <span className="font-bold text-purple-300">💡 Tip:</span> Make your NFT competitive by checking other listings first!
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full relative group/btn overflow-hidden rounded-2xl py-7 px-10 font-bold text-white text-2xl transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 group-hover/btn:scale-110 transition-transform duration-300"></div>
            <span className="relative flex items-center justify-center gap-3">
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Listing NFT...
                </>
              ) : (
                <>
                  🚀 List NFT for Sale
                </>
              )}
            </span>
          </button>
        </form>
      </div>
    </div>
  )
}
