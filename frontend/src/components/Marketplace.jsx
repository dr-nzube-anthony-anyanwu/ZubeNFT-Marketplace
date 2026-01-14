import { useState, useEffect } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import MARKETPLACE_ABI from '../abi/ZubeMarketplace.json'
import NFTCard from './NFTCard'

const MARKETPLACE_CONTRACT = import.meta.env.VITE_MARKETPLACE_ADDRESS

export default function Marketplace({ signer, account }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchListings()
  }, [])

  const fetchListings = async () => {
    try {
      const provider = new BrowserProvider(window.ethereum)
      const contract = new Contract(MARKETPLACE_CONTRACT, MARKETPLACE_ABI, provider)

      console.log('Fetching from marketplace contract:', MARKETPLACE_CONTRACT)
      
      // Use getActiveListings() to get all active listings at once
      const activeListings = await contract.getActiveListings()
      console.log('Active listings from contract:', activeListings)
      
      const items = activeListings.map((listing, index) => ({
        id: index + 1,
        tokenId: listing.tokenId.toString(),
        seller: listing.seller,
        price: listing.price.toString(),
        active: listing.active,
      }))

      console.log('Processed listings:', items.length)
      setListings(items)
    } catch (error) {
      console.error('Fetch listings error:', error)
      alert('Error loading marketplace: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-10">
        <div className="animate-spin">
          <div className="text-9xl">🎨</div>
        </div>
        <p className="text-slate-300 text-3xl font-semibold">Loading marketplace...</p>
      </div>
    )
  }

  return (
    <div className="w-full overflow-hidden">
      <div className="ml-8 sm:ml-12 md:ml-16 lg:ml-24 xl:ml-32 mr-8 sm:mr-12 md:mr-16 lg:mr-24 xl:mr-32 py-16 space-y-12">
      
        {/* Header Section - with lots of spacing */}
        <div className="space-y-8 pb-8">
          <div className="flex items-center gap-6">
            <span className="text-7xl">🛒</span>
            <div className="space-y-4">
              <h2 className="text-6xl md:text-7xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">NFT Marketplace</h2>
              <p className="text-slate-400 text-lg">Browse and purchase unique NFTs</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        {listings.length === 0 ? (
          <div className="text-center py-32 space-y-8">
            <div className="text-9xl">📭</div>
            <div className="space-y-4">
              <p className="text-slate-300 text-3xl font-semibold">No NFTs available for sale yet</p>
              <p className="text-slate-500 text-xl">Be the first to mint and list your NFT!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Stats Card with top margin */}
            <div className="pt-8">
              <div className="inline-block px-8 py-4 bg-gradient-to-r from-purple-900/40 to-pink-900/40 border border-purple-500/40 rounded-2xl">
                <p className="text-purple-300 font-bold text-lg">
                  ✨ {listings.length} NFT{listings.length !== 1 ? 's' : ''} for sale
                </p>
              </div>
            </div>

            {/* NFT Grid - with very generous spacing */}
            <div className="space-y-16">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 xl:gap-16 py-12">
                {listings.map((listing) => (
                  <div key={listing.id} className="h-full">
                    <NFTCard
                      listing={listing}
                      account={account}
                      signer={signer}
                      onPurchase={fetchListings}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom spacing */}
            <div className="h-24"></div>
          </div>
        )}
      </div>
    </div>
  )
}
