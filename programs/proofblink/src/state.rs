use anchor_lang::prelude::*;

use crate::constants::MAX_RULE_LEN;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum BountyStatus {
    Open,
    Submitted,
    Released,
    Cancelled,
}

#[account]
#[derive(InitSpace)]
pub struct Bounty {
    pub bounty_id: u64,
    pub creator: Pubkey,
    pub verifier: Pubkey,
    pub amount: u64,
    pub status: BountyStatus,
    pub claimant: Pubkey,
    pub proof_hash: [u8; 32],
    pub bump: u8,
    #[max_len(MAX_RULE_LEN)]
    pub rule: String,
}
