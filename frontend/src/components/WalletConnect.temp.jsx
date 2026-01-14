import { useState } from 'react'
import { BrowserProvider } from 'ethers'

const SEPOLIA_CHAIN_ID = 11155111

export default function WalletConnect({ setAccount, setSigner }) {
  const [loading, setLoading] = useState(false)

  const connect = async () => {
    try {
      setLoading(true)
      const provider = new BrowserProvider(window.ethereum)
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const signer = await provider.getSigner()
      setAccount(accounts[0])
      setSigner(signer)
      alert('Connected: ' + accounts[0])
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <button onClick={connect} disabled={loading} className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold">
        {loading ? 'Connecting...' : 'Connect MetaMask'}
      </button>
    </div>
  )
}
