import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { ethers } from "https://esm.sh/ethers@5.7.2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-internal-secret',
}

const CONTRACT_ADDRESS = Deno.env.get('CONTRACT_ADDRESS')!
const ADMIN_PRIVATE_KEY = Deno.env.get('ADMIN_PRIVATE_KEY')!
const RSK_RPC_URL = Deno.env.get('RSK_RPC_URL') ?? 'https://public-node.testnet.rsk.co'
const INTERNAL_SECRET = Deno.env.get('INTERNAL_SECRET') ?? 'loyaltad-internal-secret'

const CONTRACT_ABI = [
  {
    name: 'mintTokens',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'userWallet', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [],
  },
]

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Auth check: admin JWT or internal secret
    const authHeader = req.headers.get('Authorization')
    const internalSecret = req.headers.get('x-internal-secret')

    let isAuthorized = false

    if (internalSecret === INTERNAL_SECRET) {
      isAuthorized = true
    } else if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user }, error } = await supabase.auth.getUser(token)
      if (!error && user) isAuthorized = true
    }

    if (!isAuthorized) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { walletAddress, amount, missionId, missionTitle } = await req.json()

    if (!walletAddress || !amount || amount <= 0) {
      return new Response(JSON.stringify({ error: 'walletAddress y amount son requeridos' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Connect to RSK and mint
    const provider = new ethers.providers.JsonRpcProvider(RSK_RPC_URL)
    const wallet = new ethers.Wallet(ADMIN_PRIVATE_KEY, provider)
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet)

    const amountWei = ethers.utils.parseUnits(String(amount), 18)
    const tx = await contract.mintTokens(walletAddress, amountWei)
    await tx.wait()

    // Record transaction in Supabase
    await supabase.from('loyalty_transactions').insert([{
      wallet_address: walletAddress.toLowerCase(),
      business_name: 'Loyaltad Master',
      type: missionId ? 'mission' : 'mint',
      amount: amount,
      reward_id: missionId ?? null,
      tx_hash: tx.hash,
    }])

    return new Response(JSON.stringify({ success: true, txHash: tx.hash }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error) {
    console.error('mint-tokens error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
