use anchor_lang::prelude::*;

use crate::constants::BOUNTY_SEED;
use crate::error::ProofBlinkError;
use crate::state::{Bounty, BountyStatus};

#[derive(Accounts)]
pub struct SubmitProof<'info> {
    pub claimant: Signer<'info>,

    #[account(
        mut,
        seeds = [BOUNTY_SEED, bounty.creator.as_ref(), &bounty.bounty_id.to_le_bytes()],
        bump = bounty.bump,
        constraint = bounty.status == BountyStatus::Open @ ProofBlinkError::BountyNotOpen
    )]
    pub bounty: Account<'info, Bounty>,
}

pub fn handle_submit_proof(ctx: Context<SubmitProof>, proof_hash: [u8; 32]) -> Result<()> {
    let bounty = &mut ctx.accounts.bounty;
    bounty.claimant = ctx.accounts.claimant.key();
    bounty.proof_hash = proof_hash;
    bounty.status = BountyStatus::Submitted;
    Ok(())
}
