use anchor_lang::prelude::*;

#[error_code]
pub enum ProofBlinkError {
    #[msg("Odul miktari sifirdan buyuk olmali")]
    InvalidAmount,
    #[msg("Kural metni cok uzun")]
    RuleTooLong,
    #[msg("Gorev acik durumda degil")]
    BountyNotOpen,
    #[msg("Gorev dogrulama bekleme durumunda degil")]
    BountyNotSubmitted,
    #[msg("Sadece yetkili dogrulayici bu islemi yapabilir")]
    UnauthorizedVerifier,
    #[msg("Odul sadece teslim eden cuzdana gonderilebilir")]
    WrongClaimant,
    #[msg("Sadece gorevi acan cuzdan iptal edebilir")]
    NotCreator,
    #[msg("Bu gorev artik iptal edilemez")]
    CannotCancel,
}
