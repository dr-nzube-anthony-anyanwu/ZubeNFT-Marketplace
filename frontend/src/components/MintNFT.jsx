import { useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import ZUBENFT_ABI from '../abi/ZubeNFT.json'

const NFT_CONTRACT = import.meta.env.VITE_NFT_ADDRESS
const BACKEND_URL = 'http://127.0.0.1:3001'

export default function MintNFT({ signer, account }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: null,
  })
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [mintSuccess, setMintSuccess] = useState(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({ ...formData, image: file })
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleMint = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.description || !formData.image) {
      alert('Please fill in all fields')
      return
    }

    try {
      setLoading(true)

      const uploadFormData = new FormData()
      uploadFormData.append('file', formData.image)
      uploadFormData.append('name', formData.name)
      uploadFormData.append('description', formData.description)

      const uploadResponse = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        body: uploadFormData,
      })

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json().catch(() => ({ error: 'Unknown error' }))
        const errorMessage = errorData.details || errorData.error || uploadResponse.statusText
        throw new Error(`Upload failed: ${errorMessage}`)
      }

      const { metadataUrl } = await uploadResponse.json()

      const contract = new Contract(NFT_CONTRACT, ZUBENFT_ABI, signer)
      const tx = await contract.mint(metadataUrl)
      const receipt = await tx.wait()

      // Extract token ID from Transfer event logs
      let tokenId = null
      if (receipt && receipt.logs) {
        // Look for Transfer event (ERC721 standard)
        // Transfer event signature: Transfer(address indexed from, address indexed to, uint256 indexed tokenId)
        for (const log of receipt.logs) {
          try {
            const parsed = contract.interface.parseLog(log)
            if (parsed && parsed.name === 'Transfer') {
              tokenId = parsed.args.tokenId.toString()
              break
            }
          } catch (e) {
            // Not a Transfer event from our contract, continue
          }
        }
      }

      // Set success message with token ID
      setMintSuccess({
        name: formData.name,
        tokenId: tokenId || 'View in Etherscan',
        txHash: tx.hash
      })

      alert('✅ NFT minted successfully!')
      setFormData({ name: '', description: '', image: null })
      setPreview(null)
    } catch (error) {
      console.error('Mint error details:', error)
      console.error('Error message:', error.message)
      alert('Mint failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-28 border border-purple-500/30 space-y-10">
        <div className="flex items-center gap-6 mb-8">
          <span className="text-7xl">🎨</span>
          <h2 className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Create & Mint NFT</h2>
        </div>

        {/* Success Message */}
        {mintSuccess && (
          <div className="relative group/success overflow-hidden rounded-2xl p-8 bg-gradient-to-r from-emerald-900/40 to-green-900/40 border-2 border-emerald-500/60 shadow-xl">
            <div className="absolute inset-0 bg-emerald-600/5 animate-pulse"></div>
            <div className="relative space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-emerald-300 font-bold text-2xl flex items-center gap-3">
                  ✅ NFT Minted Successfully!
                </h3>
                <button
                  onClick={() => setMintSuccess(null)}
                  className="text-emerald-400 hover:text-emerald-300 font-bold text-xl"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-3 bg-slate-950/40 rounded-xl p-5 border border-emerald-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">NFT Name:</span>
                  <span className="text-emerald-200 font-bold text-lg">{mintSuccess.name}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Token ID:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-200 font-bold text-lg font-mono bg-slate-900/60 px-4 py-2 rounded-lg border border-emerald-500/30">
                      #{mintSuccess.tokenId}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(mintSuccess.tokenId)
                        alert('Token ID copied to clipboard!')
                      }}
                      className="px-3 py-2 bg-emerald-600/40 hover:bg-emerald-600/60 text-emerald-200 rounded-lg font-semibold transition"
                      title="Copy Token ID"
                    >
                      📋
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Transaction:</span>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${mintSuccess.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 font-bold underline"
                  >
                    View on Etherscan →
                  </a>
                </div>
              </div>

              <p className="text-emerald-300 text-sm">💡 Use this Token ID to list your NFT for sale!</p>
            </div>
          </div>
        )}

        <form onSubmit={handleMint} className="space-y-10">
          {/* Name Input */}
          <div className="space-y-6">
            <label className="block text-purple-300 font-bold text-xl">NFT Name</label>
            <input
              type="text"
              placeholder="e.g., Cosmic Dreams #1"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-6 py-5 bg-slate-900/50 border-2 border-purple-500/30 text-white placeholder-slate-500 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition text-lg"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-6">
            <label className="block text-purple-300 font-bold text-xl">Description</label>
            <textarea
              placeholder="Tell the story of your NFT... What makes it special?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-6 py-5 bg-slate-900/50 border-2 border-purple-500/30 text-white placeholder-slate-500 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition h-48 resize-none text-lg"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-6">
            <label className="block text-purple-300 font-bold text-xl">Upload Image</label>
            <div className={`relative px-10 py-16 border-3 border-dashed rounded-3xl text-center transition cursor-pointer ${
              preview ? 'border-green-500/50 bg-green-500/10' : 'border-purple-500/50 bg-purple-500/10 hover:border-purple-400 hover:bg-purple-500/20'
            }`}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {preview ? (
                <div className="space-y-6">
                  <img src={preview} alt="Preview" className="w-52 h-52 mx-auto rounded-2xl object-cover shadow-lg border-2 border-green-500/50" />
                  <p className="text-green-400 font-bold text-lg">✓ Image selected</p>
                  <p className="text-slate-400 text-base">Click to change</p>
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-6xl">📸</p>
                  <p className="text-slate-300 font-bold text-xl">Click or drag to upload image</p>
                  <p className="text-slate-500 text-lg">PNG, JPG, GIF up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Mint Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full relative group/btn overflow-hidden rounded-2xl py-7 px-10 font-bold text-white text-2xl transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 group-hover/btn:scale-110 transition-transform duration-300"></div>
            <span className="relative flex items-center justify-center gap-3">
              {loading ? (
                <>
                  <svg className="animate-spin h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Minting NFT...
                </>
              ) : (
                <>
                  ✨ Mint NFT
                </>
              )}
            </span>
          </button>
        </form>
      </div>
    </div>
  )
}