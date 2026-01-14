import { useState } from 'react'
import WalletConnect from './components/WalletConnect'
import Home from './components/Home'
import MintNFT from './components/MintNFT'
import ListNFT from './components/ListNFT'
import Marketplace from './components/Marketplace'

export default function App() {
  const [account, setAccount] = useState(null)
  const [signer, setSigner] = useState(null)
  const [currentPage, setCurrentPage] = useState('home')

  const handleDisconnect = () => {
    setAccount(null)
    setSigner(null)
    setCurrentPage('home')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute -bottom-40 left-1/2 w-96 h-96 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-40 bg-slate-950/70 backdrop-blur-2xl sticky top-0 border-b border-purple-500/10 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent drop-shadow-lg">
              ✨ ZubeNFT
            </h1>
            <span className="hidden sm:inline text-xs font-semibold text-purple-300 bg-purple-900/40 px-4 py-2 rounded-full border border-purple-500/20 uppercase tracking-wider">
              Ethereum Sepolia
            </span>
          </div>

          {account ? (
            <div className="flex gap-3 items-center flex-wrap justify-end">
              <button
                onClick={() => setCurrentPage('marketplace')}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all transform hover:scale-105 duration-200 ${
                  currentPage === 'marketplace'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/40'
                    : 'bg-slate-800/60 text-slate-300 hover:text-white border border-slate-600/50 hover:border-purple-500/50'
                }`}
              >
                🛒 Marketplace
              </button>
              <button
                onClick={() => setCurrentPage('mint')}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all transform hover:scale-105 duration-200 ${
                  currentPage === 'mint'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/40'
                    : 'bg-slate-800/60 text-slate-300 hover:text-white border border-slate-600/50 hover:border-purple-500/50'
                }`}
              >
                🎨 Mint
              </button>
              <button
                onClick={() => setCurrentPage('list')}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all transform hover:scale-105 duration-200 ${
                  currentPage === 'list'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/40'
                    : 'bg-slate-800/60 text-slate-300 hover:text-white border border-slate-600/50 hover:border-purple-500/50'
                }`}
              >
                📤 List
              </button>
              <div className="w-px h-8 bg-gradient-to-b from-transparent via-purple-500/30 to-transparent"></div>
              <span className="text-sm text-purple-300 font-mono bg-purple-900/30 px-4 py-2 rounded-xl border border-purple-500/20 whitespace-nowrap">
                {account.substring(0, 6)}...{account.substring(38)}
              </span>
              <button
                onClick={handleDisconnect}
                className="px-5 py-2.5 bg-red-600/80 hover:bg-red-700 text-white rounded-xl font-semibold transition-all transform hover:scale-105 border border-red-500/40 duration-200"
              >
                Disconnect
              </button>
            </div>
          ) : null}
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 w-full">
        {!account ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-32">
            <WalletConnect setAccount={setAccount} setSigner={setSigner} />
          </div>
        ) : currentPage === 'home' ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-32">
            <Home setCurrentPage={setCurrentPage} />
          </div>
        ) : currentPage === 'mint' ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-32">
            <MintNFT signer={signer} account={account} />
          </div>
        ) : currentPage === 'list' ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-32">
            <ListNFT signer={signer} account={account} />
          </div>
        ) : (
          <Marketplace signer={signer} account={account} />
        )}
      </main>
    </div>
  )
}