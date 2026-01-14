export default function Home({ setCurrentPage }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-20">
      {/* Header */}
      <div className="text-center space-y-6">
        <h1 className="text-7xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
          ZubeNFT
        </h1>
        <p className="text-2xl text-slate-300 font-semibold">
          Your NFT Marketplace on Ethereum Sepolia Testnet
        </p>
      </div>

      {/* Navigation Buttons */}
      <div className="flex flex-col gap-6 w-full max-w-2xl">
        <button
          onClick={() => setCurrentPage('mint')}
          className="w-full py-6 px-8 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-2xl font-bold rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-2xl hover:shadow-purple-500/50"
        >
          🎨 Mint NFTs
        </button>

        <button
          onClick={() => setCurrentPage('list')}
          className="w-full py-6 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-2xl font-bold rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-2xl hover:shadow-blue-500/50"
        >
          📤 List NFT for Sale
        </button>

        <button
          onClick={() => setCurrentPage('marketplace')}
          className="w-full py-6 px-8 bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-700 hover:to-blue-700 text-white text-2xl font-bold rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-2xl hover:shadow-pink-500/50"
        >
          🛒 Browse & Buy NFTs
        </button>
      </div>

      {/* Footer Text */}
      <p className="text-slate-400 text-center text-lg max-w-2xl">
        Connected to Ethereum Sepolia Testnet • Use the navigation buttons above to explore the marketplace
      </p>
    </div>
  )
}
