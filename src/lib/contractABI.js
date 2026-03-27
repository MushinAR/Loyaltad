// Contract address from environment variable
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS ||
  '0x0000000000000000000000000000000000000000'

// Full ABI for LoyaltyToken.sol
export const CONTRACT_ABI = [
  // ── ERC-20 standard ───────────────────────────────────────────────────────
  {
    name: 'name',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    name: 'totalSupply',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to',     type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner',   type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount',  type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'transferFrom',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'from',   type: 'address' },
      { name: 'to',     type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },

  // ── LoyaltyToken custom functions ─────────────────────────────────────────
  {
    name: 'registerBusiness',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'businessWallet', type: 'address' },
      { name: 'name',           type: 'string'  },
    ],
    outputs: [],
  },
  {
    name: 'setBusinessStatus',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'businessWallet', type: 'address' },
      { name: 'active',         type: 'bool'    },
    ],
    outputs: [],
  },
  {
    name: 'mintTokens',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'userWallet', type: 'address' },
      { name: 'amount',     type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'redeemTokens',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'amount',   type: 'uint256' },
      { name: 'rewardId', type: 'string'  },
    ],
    outputs: [],
  },
  {
    name: 'isBusiness',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'wallet', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'getBusinessList',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address[]' }],
  },
  {
    name: 'getBusinessInfo',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'businessWallet', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'name',          type: 'string'  },
          { name: 'isActive',      type: 'bool'    },
          { name: 'totalMinted',   type: 'uint256' },
          { name: 'totalRedeemed', type: 'uint256' },
        ],
      },
    ],
  },
  {
    name: 'businesses',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [
      { name: 'name',          type: 'string'  },
      { name: 'isActive',      type: 'bool'    },
      { name: 'totalMinted',   type: 'uint256' },
      { name: 'totalRedeemed', type: 'uint256' },
    ],
  },
  {
    name: 'owner',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
  },

  // ── Events ────────────────────────────────────────────────────────────────
  {
    name: 'BusinessRegistered',
    type: 'event',
    inputs: [
      { name: 'businessWallet', type: 'address', indexed: true },
      { name: 'name',           type: 'string',  indexed: false },
    ],
  },
  {
    name: 'TokensMinted',
    type: 'event',
    inputs: [
      { name: 'user',     type: 'address', indexed: true  },
      { name: 'business', type: 'address', indexed: true  },
      { name: 'amount',   type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'TokensRedeemed',
    type: 'event',
    inputs: [
      { name: 'user',     type: 'address', indexed: true  },
      { name: 'amount',   type: 'uint256', indexed: false },
      { name: 'rewardId', type: 'string',  indexed: false },
    ],
  },
  {
    name: 'Transfer',
    type: 'event',
    inputs: [
      { name: 'from',  type: 'address', indexed: true  },
      { name: 'to',    type: 'address', indexed: true  },
      { name: 'value', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'Approval',
    type: 'event',
    inputs: [
      { name: 'owner',   type: 'address', indexed: true  },
      { name: 'spender', type: 'address', indexed: true  },
      { name: 'value',   type: 'uint256', indexed: false },
    ],
  },
]
