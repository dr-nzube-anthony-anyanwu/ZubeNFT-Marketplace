import { useState, useEffect } from 'react'
import { BrowserProvider } from 'ethers'

const SEPOLIA_CHAIN_ID = 11155111

export default function WalletConnect({ setAccount, setSigner }) {
  const [loading, setLoading] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [connectedAddress, setConnectedAddress] = useState('')

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      // Wait for MetaMask to inject itself
      let retries = 0
      while (!window.ethereum && retries < 10) {
        await new Promise(resolve => setTimeout(resolve, 100))
        retries++
      }

      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          })
          if (accounts.length > 0) {
            setIsConnected(true)
            setConnectedAddress(accounts[0])
          }
        } catch (error) {
          console.log('Error checking connection:', error)
        }
      } else {
        console.warn('MetaMask not detected. Make sure the extension is installed and enabled.')
      }
    }
    checkConnection()
  }, [])

  const disconnectWallet = () => {
    setIsConnected(false)
    setConnectedAddress('')
    setAccount(null)
    setSigner(null)
  }

  const connectWallet = async () => {
    try {
      setLoading(true)

      if (!window.ethereum) {
        alert('❌ MetaMask not detected!\n\nPlease:\n1. Install MetaMask browser extension\n2. Refresh this page\n3. Make sure MetaMask is enabled in your extensions\n\nTip: Try using 127.0.0.1:3000 instead of localhost:3000')
        setLoading(false)
        return
      }

      // Verify MetaMask is the correct provider
      if (!window.ethereum.isMetaMask) {
        console.warn('window.ethereum is not MetaMask')
      }

      console.log('Requesting accounts from MetaMask...')
      let accounts

      try {
        // Add timeout to prevent hanging (30 seconds - allows time for user interaction)
        accounts = await Promise.race([
          window.ethereum.request({
            method: 'eth_requestAccounts',
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('MetaMask request timed out. Please ensure MetaMask is open and responding.')), 30000)
          )
        ])
      } catch (error) {
        console.error('Account request error:', error)
        
        if (error.message && error.message.includes('timed out')) {
          alert('⏳ Request timed out!\n\nPlease:\n1. Make sure MetaMask popup appeared (check top-right)\n2. Click "Connect" or "Next" in MetaMask\n3. Try connecting again\n\nIf popup never appeared, make sure MetaMask extension is enabled.')
        } else if (error.code === 4001) {
          alert('❌ Connection rejected. You rejected the request in MetaMask.')
        } else if (error.code === -32002) {
          alert('⏳ MetaMask is already processing a request. Please check your extension.')
        } else if (error.message && error.message.includes('unresponsive')) {
          alert('⚠️ MetaMask is not responding.\n\nPlease:\n1. Click the MetaMask extension\n2. Click "Restart MetaMask"\n3. Come back and try again')
        } else if (error.message && error.message.includes('Invalid provider')) {
          alert('❌ MetaMask provider is invalid. Try refreshing the page.')
        } else {
          alert('❌ Connection failed: ' + error.message + '\n\nPlease:\n1) Make sure MetaMask is open\n2) Refresh the page\n3) Try connecting again')
        }
        setLoading(false)
        return
      }

      if (!accounts || accounts.length === 0) {
        alert('❌ No accounts found. Please unlock MetaMask and make sure an account is available.')
        setLoading(false)
        return
      }

      console.log('Connected account:', accounts[0])

      const provider = new BrowserProvider(window.ethereum)

      // Get network info with timeout
      let network
      try {
        network = await Promise.race([
          provider.getNetwork(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Network check timed out')), 15000)
          )
        ])
      } catch (error) {
        console.error('Network check error:', error)
        alert('⚠️ Could not verify network. Please make sure MetaMask is connected to Sepolia testnet.')
        setLoading(false)
        return
      }

      console.log('Network chain ID:', network.chainId)

      // If not on Sepolia, request network switch
      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        console.log('Wrong network. Requesting switch to Sepolia...')
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x' + SEPOLIA_CHAIN_ID.toString(16) }],
          })
        } catch (switchError) {
          if (switchError.code === 4902) {
            alert('⚠️ Sepolia network not found in MetaMask. Please add it manually.')
          } else if (switchError.code === 4001) {
            alert('❌ Network switch rejected by user.')
          } else if (switchError.code === -32002) {
            alert('⏳ MetaMask is already processing a request. Try again.')
          } else {
            alert('❌ Failed to switch network: ' + switchError.message)
          }
          setLoading(false)
          return
        }
      }

      // Get signer
      const signer = await provider.getSigner()
      setAccount(accounts[0])
      setSigner(signer)
      setIsConnected(true)
      setConnectedAddress(accounts[0])
      alert('✅ Connected: ' + accounts[0])
      console.log('✅ Wallet connected successfully')
    } catch (error) {
      console.error('❌ Connection error:', error)
      alert('❌ Failed to connect wallet: ' + error.message + '\n\nPlease try:\n1) Refreshing the page\n2) Restarting MetaMask\n3) Connecting again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[95vh] py-40">
      <div className="relative group w-full max-w-2xl">
        {/* Glowing background */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur-2xl opacity-60 group-hover:opacity-80 transition duration-1000 group-hover:duration-300 animate-pulse"></div>
        
        {/* Card */}
        <div className="relative bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl rounded-3xl p-16 text-center border border-purple-500/30 shadow-2xl space-y-12">
          <div className="text-9xl drop-shadow-lg">🦊</div>
          
          <div className="space-y-8">
            <h2 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent leading-tight tracking-tight">
              Welcome to ZubeNFT
            </h2>
            
            <p className="text-slate-300 text-lg leading-relaxed font-medium">
              Your gateway to the NFT marketplace on Ethereum Sepolia Testnet
            </p>
          </div>

          {!isConnected ? (
            <button
              onClick={connectWallet}
              disabled={loading}
              className="w-full relative group/btn overflow-hidden rounded-2xl py-6 px-12 font-bold text-white text-xl transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 group-hover/btn:scale-110 transition-transform duration-300"></div>
              <span className="relative flex items-center justify-center gap-3">
                {loading ? (
                  <>
                    <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Connecting...
                  </>
                ) : (
                  <>
                    🦊 Connect MetaMask Wallet
                  </>
                )}
              </span>
            </button>
          ) : (
            <div className="space-y-6 py-4">
              <div className="relative group/connected overflow-hidden rounded-2xl p-5 bg-gradient-to-r from-emerald-900/30 to-green-900/30 border border-emerald-500/50 hover:border-emerald-500/80 transition duration-300 shadow-xl">
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">✅</span>
                    <div className="text-left">
                      <p className="text-emerald-300 text-xs font-mono uppercase tracking-widest">Connected</p>
                      <p className="text-slate-200 text-base font-bold truncate">{connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}</p>
                    </div>
                  </div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                </div>
              </div>

              <button
                onClick={disconnectWallet}
                className="w-full py-4 px-8 bg-red-600/80 hover:bg-red-700 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-105 active:scale-95 border border-red-500/40 duration-200 shadow-lg hover:shadow-xl hover:shadow-red-500/30"
              >
                🔌 Disconnect Wallet
              </button>
            </div>
          )}

          <p className="text-slate-400 text-sm pt-4">
            Make sure MetaMask is installed and you're on Sepolia testnet
          </p>
        </div>
      </div>
    </div>
  )
}