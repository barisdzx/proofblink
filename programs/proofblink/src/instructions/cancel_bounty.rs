use anchor_lang::prelude::*;

use crate::constants::BOUNTY_SEED;
use crate::error::ProofBlinkError;
use crate::state::{Bounty, BountyStatus};

#[derive(Accounts)]
pub struct CancelBounty<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,

    #[account(
        mut,
        close = creator,
        seeds = [BOUNTY_SEED, bounty.creator.as_ref(), &bounty.bounty_id.to_le_bytes()],
        bump = bounty.bump,
        has_one = creator @ ProofBlinkError::NotCreator,
        constraint = bounty.status == BountyStatus::Open
            || bounty.status == BountyStatus::Submitted @ ProofBlinkError::CannotCancel
    )]
    pub bounty: Account<'info, Bounty>,
}

pub fn handle_cancel_bounty(_ctx: Context<CancelBounty>) -> Result<()> {
    // Hesap close = creator ile kapanir; odul + rent isverene iade edilir
    Ok(())
}
