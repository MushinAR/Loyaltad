import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[LoyalChain] Supabase env vars missing. ' +
    'Copy .env.example → .env and fill in your credentials.'
  )
}

const validUrl = supabaseUrl && supabaseUrl.startsWith('http')
  ? supabaseUrl
  : 'https://placeholder.supabase.co'

const validKey = supabaseKey && !supabaseKey.includes('your_')
  ? supabaseKey
  : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder'

export const supabase = createClient(validUrl, validKey)

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Fetch the transaction history for a given wallet address.
 * Table: loyalty_transactions
 *   id, wallet_address, business_name, type (mint|redeem), amount, reward_id, created_at
 */
export async function fetchTransactions(walletAddress, limit = 20) {
  const { data, error } = await supabase
    .from('loyalty_transactions')
    .select('*')
    .eq('wallet_address', walletAddress.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

/**
 * Insert a transaction record (called after a blockchain tx confirms).
 */
export async function insertTransaction({
  walletAddress,
  businessAddress,
  businessName,
  type,       // 'mint' | 'redeem'
  amount,
  rewardId,
  txHash,
}) {
  const { data, error } = await supabase
    .from('loyalty_transactions')
    .insert([{
      wallet_address:   walletAddress.toLowerCase(),
      business_address: businessAddress?.toLowerCase(),
      business_name:    businessName,
      type,
      amount,
      reward_id:        rewardId,
      tx_hash:          txHash,
    }])
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Fetch available rewards/prizes for a business.
 * Table: loyalty_prizes
 *   id, business_address, name, description, token_cost, emoji, is_active
 */
export async function fetchPrizes(businessAddress) {
  const query = supabase
    .from('loyalty_prizes')
    .select('*')
    .eq('is_active', true)
    .order('token_cost', { ascending: true })

  if (businessAddress) {
    query.eq('business_address', businessAddress.toLowerCase())
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

/**
 * Fetch loyalty rules for a business.
 * Table: loyalty_rules
 *   id, business_address, name, description, tokens_reward, is_active
 */
export async function fetchRules(businessAddress) {
  const { data, error } = await supabase
    .from('loyalty_rules')
    .select('*')
    .eq('business_address', businessAddress.toLowerCase())
    .order('created_at', { ascending: true })

  if (error) throw error
  return data || []
}

// ── User helpers ────────────────────────────────────────────────────────────

export async function getOrCreateUser(walletAddress) {
  const addr = walletAddress.toLowerCase()
  // Try to get existing user
  const { data: existing } = await supabase
    .from('users')
    .select('*')
    .eq('wallet_address', addr)
    .single()
  if (existing) return existing

  // Create new user
  const { data, error } = await supabase
    .from('users')
    .insert([{ wallet_address: addr }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Mission helpers ─────────────────────────────────────────────────────────

export async function fetchMissions() {
  const { data, error } = await supabase
    .from('missions')
    .select('*')
    .eq('is_active', true)
    .order('tokens_reward', { ascending: false })
  if (error) throw error
  return data || []
}

export async function fetchUserMissions(walletAddress) {
  const { data, error } = await supabase
    .from('user_missions')
    .select('mission_id, completed_at')
    .eq('wallet_address', walletAddress.toLowerCase())
  if (error) throw error
  return data || []
}

export async function completeMission(walletAddress, missionId, txHash) {
  const { data, error } = await supabase
    .from('user_missions')
    .insert([{
      wallet_address: walletAddress.toLowerCase(),
      mission_id: missionId,
      tx_hash: txHash,
    }])
    .select()
    .single()
  if (error) throw error
  return data
}
