pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("8ZCjUgJTXJQQSDZaJhW95HL48y6pYWPtRALLumrtS2w6");

#[program]
pub mod proofblink {
    use super::*;

    pub fn create_bounty(
        ctx: Context<CreateBounty>,
        bounty_id: u64,
        verifier: Pubkey,
        amount: u64,
        rule: String,
    ) -> Result<()> {
        crate::instructions::create_bounty::handle_create_bounty(ctx, bounty_id, verifier, amount, rule)
    }

    pub fn submit_proof(ctx: Context<SubmitProof>, proof_hash: [u8; 32]) -> Result<()> {
        crate::instructions::submit_proof::handle_submit_proof(ctx, proof_hash)
    }

    pub fn release_funds(ctx: Context<ReleaseFunds>, proof_hash: [u8; 32]) -> Result<()> {
        crate::instructions::release_funds::handle_release_funds(ctx, proof_hash)
    }

    pub fn cancel_bounty(ctx: Context<CancelBounty>) -> Result<()> {
        crate::instructions::cancel_bounty::handle_cancel_bounty(ctx)
    }
}
