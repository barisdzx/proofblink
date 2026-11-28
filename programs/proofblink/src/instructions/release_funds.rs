use anchor_lang::prelude::*;

use crate::constants::BOUNTY_SEED;
use crate::error::ProofBlinkError;
use crate::state::{Bounty, BountyStatus};

#[derive(Accounts)]
pub struct ReleaseFunds<'info> {
    pub verifier: Signer<'info>,

    #[account(mut)]
    pub claimant: SystemAccount<'info>,

    #[account(
        mut,
        seeds = [BOUNTY_SEED, bounty.creator.as_ref(), &bounty.bounty_id.to_le_bytes()],
        bump = bounty.bump,
        has_one = verifier @ ProofBlinkError::UnauthorizedVerifier,
        has_one = claimant @ ProofBlinkError::WrongClaimant,
        constraint = bounty.status == BountyStatus::Submitted @ ProofBlinkError::BountyNotSubmitted
    )]
    pub bounty: Account<'info, Bounty>,
}

pub fn handle_release_funds(ctx: Context<ReleaseFunds>, proof_hash: [u8; 32]) -> Result<()> {
    let amount = ctx.accounts.bounty.amount;

    // PDA kontrata ait oldugu icin lamport'lari dogrudan tasiyabiliriz
    ctx.accounts.bounty.sub_lamports(amount)?;
    ctx.accounts.claimant.add_lamports(amount)?;

    let bounty = &mut ctx.accounts.bounty;
    bounty.proof_hash = proof_hash;
    bounty.status = BountyStatus::Released;
    Ok(())
}
