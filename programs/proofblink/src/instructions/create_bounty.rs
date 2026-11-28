use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

use crate::constants::{BOUNTY_SEED, MAX_RULE_LEN};
use crate::error::ProofBlinkError;
use crate::state::{Bounty, BountyStatus};

#[derive(Accounts)]
#[instruction(bounty_id: u64)]
pub struct CreateBounty<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,

    #[account(
        init,
        payer = creator,
        space = 8 + Bounty::INIT_SPACE,
        seeds = [BOUNTY_SEED, creator.key().as_ref(), &bounty_id.to_le_bytes()],
        bump
    )]
    pub bounty: Account<'info, Bounty>,

    pub system_program: Program<'info, System>,
}

pub fn handle_create_bounty(
    ctx: Context<CreateBounty>,
    bounty_id: u64,
    verifier: Pubkey,
    amount: u64,
    rule: String,
) -> Result<()> {
    require!(amount > 0, ProofBlinkError::InvalidAmount);
    require!(rule.len() <= MAX_RULE_LEN, ProofBlinkError::RuleTooLong);

    // Odulu isverenin cuzdanindan PDA kasasina kilitle
    let cpi_ctx = CpiContext::new(
        ctx.accounts.system_program.key(),
        Transfer {
            from: ctx.accounts.creator.to_account_info(),
            to: ctx.accounts.bounty.to_account_info(),
        },
    );
    transfer(cpi_ctx, amount)?;

    let bounty = &mut ctx.accounts.bounty;
    bounty.bounty_id = bounty_id;
    bounty.creator = ctx.accounts.creator.key();
    bounty.verifier = verifier;
    bounty.amount = amount;
    bounty.status = BountyStatus::Open;
    bounty.claimant = Pubkey::default();
    bounty.proof_hash = [0u8; 32];
    bounty.bump = ctx.bumps.bounty;
    bounty.rule = rule;

    Ok(())
}
