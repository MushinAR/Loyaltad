// XO Connect + ethers.js integration for RSK testnet
import { ethers } from 'ethers'

export const RSK_TESTNET = {
  chainId: '0x1F', // 31 decimal
  chainName: 'RSK Testnet',
  nativeCurrency: { name: 'tRBTC', symbol: 'tRBTC', decimals: 18 },
  rpcUrls: ['https://public-node.testnet.rsk.co'],
  blockExplorerUrls: ['https://explorer.testnet.rsk.co'],
}

/**
 * Attempts to connect via XO Connect first, then falls back to window.ethereum.
 * Switches the connected wallet to RSK Testnet (chainId 31).
 * Returns { provider, signer, address }.
 */
export async function connectXOWallet() {
  let rawProvider

  try {
    const XOConnect = (await import('xo-connect')).default
    rawProvider = new XOConnect()
  } catch {
    if (window.ethereum) {
      rawProvider = window.ethereum
    } else {
      throw new Error(
        'No se encontró ninguna wallet. Instalá XO Connect o MetaMask.'
      )
    }
  }

  // Request accounts
  await rawProvider.request({ method: 'eth_requestAccounts' })

  // Switch to RSK testnet
  try {
    await rawProvider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: RSK_TESTNET.chainId }],
    })
  } catch (err) {
    // 4902 = chain not added yet
    if (err.code === 4902) {
      await rawProvider.request({
        method: 'wallet_addEthereumChain',
        params: [RSK_TESTNET],
      })
    } else {
      throw err
    }
  }

  const web3Provider = new ethers.providers.Web3Provider(rawProvider)
  const signer = web3Provider.getSigner()
  const address = await signer.getAddress()

  return { provider: web3Provider, signer, address }
}

/**
 * Returns a read-only provider connected to RSK Testnet (no wallet needed).
 */
export function getRSKReadProvider() {
  return new ethers.providers.JsonRpcProvider(RSK_TESTNET.rpcUrls[0])
}

/**
 * Formats an Ethereum address to a short display string.
 * e.g. 0x1234...abcd
 */
export function shortAddress(address, chars = 4) {
  if (!address) return ''
  return `${address.slice(0, 2 + chars)}...${address.slice(-chars)}`
}
