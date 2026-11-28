export type Language = "tr" | "en";

export const translations: Record<Language, Record<string, string>> = {
  tr: {
    nav_explore: "Keşfet", nav_create: "Görev Aç", nav_profile: "Profilim", nav_connect: "Cüzdanı Bağla",
    nav_devnet: "Devnet", hero_badge: "Solana Devnet üzerinde canlı",
    hero_title1: "Kod ile yönetilen", hero_title2: "otonom emanet.",
    hero_desc: "İnsan hakemlere veda edin. SOL kilitleyin, web kanıtını sunun ve ödemenizi saniyeler içinde akıllı sözleşme üzerinden otomatik alın.",
    hero_btn: "Görev Oluştur", 
    
    feat_1t: "Güvenli Escrow", feat_1d: "Ödül tutarı Solana PDA kasasında kilitlenir.",
    feat_2t: "Web Kanıtı", feat_2d: "Firecrawl API hedef URL'i canlı tarar.",
    feat_3t: "Anında Ödeme", feat_3d: "Kilitli SOL herhangi bir onay gerektirmeden aktarılır.",

    how_title: "Sistem Nasıl Çalışır?", how_desc: "İnsan hakem olmadan, tamamen kod ve yapay zeka ile yönetilen 4 adımlı süreç.",
    how_1t: "Görev Oluştur ve SOL Kilitle", how_1d: "İşveren, akıllı sözleşme ile belirlediği ödülü Solana ağındaki güvenli kasaya kilitler.",
    how_2t: "İşçi Kanıtı Sunar", how_2d: "Görevi üstlenen kişi, kuralın sağlandığı web sayfasının linkini sisteme yapıştırır.",
    how_3t: "Yapay Zeka Denetimi", how_3d: "Firecrawl sayfayı okur, Google Gemini sayfa içeriği ile kuralı karşılaştırıp karar verir.",
    how_4t: "Otonom Ödeme", how_4d: "Yapay zeka 'Evet' derse, kasadaki kilitli SOL saniyeler içinde işçinin cüzdanına aktarılır.",
    explore_title: "Görev Pazar Yeri", explore_desc: "Açık görevleri keşfet, kanıtını sun ve ödülünü anında kazan.", explore_search: "Görevlerde ara...",
    explore_filter_ope: "Açık", explore_filter_sub: "Doğrulamada", explore_filter_all: "Tümü", explore_empty: "Görev Bulunamadı", explore_empty_desc: "Bu kategoride şu an aktif bir görev yok.",
    create_title: "Yeni Görev Kilitle", create_desc: "Ödül tutarını belirle ve SOL'ü otonom kasaya emanet et.",
    create_rule: "Doğrulama Kuralı", create_amount: "Ödül (SOL)", create_verifier: "Yetkili Doğrulayıcı",
    create_btn: "Kilitle ve Görevi Başlat", create_btn_busy: "İşlem Onaylanıyor...",
    b_ope: "AÇIK", b_sub: "DOĞRULAMA BEKLİYOR", b_rel: "ÖDENDİ", b_can: "İPTAL",
    b_prize: "Ödül", b_vault: "Kasa Bakiyesi", b_rule: "Görev Kuralı", b_creator: "İşveren", b_verifier: "Yetkili Doğrulayıcı", b_judge: "ProofBlink Otonom Yargıç",
    b_submit_title: "İşi Teslim Et", b_submit_desc: "Kuralın sağlandığı web sayfasının linkini gir.", b_submit_btn: "Görevi Teslim Et",
    b_owner_title: "Bu görev size ait", b_owner_desc: "Kendi açtığınız görevi teslim edemezsiniz. İşi yapacak birini bekleyin veya iptal edin.",
    b_cancel_btn: "Görevi İptal Et ve Paramı Geri Al", b_cancel_busy: "İptal Ediliyor...",
    b_verify_title: "Otonom Doğrulama Zamanı", b_verify_desc: "Sistem URL'i tarayacak. Kural sağlanırsa SOL anında cüzdana aktarılacak.",
    b_verify_btn: "Otonom Doğrula ve Öde", b_verify_busy: "Doğrulanıyor...",
    b_step1: "1. Web sayfası taranıyor...", b_step2: "2. Yapay Zeka içeriği inceliyor...", b_step3: "3. Akıllı sözleşme imzalanıyor...",
    b_paid_title: "Ödeme Başarıyla Tamamlandı", b_paid_desc: "Kanıt zincire işlendi ve SOL kazanana aktarıldı.", b_voice_btn: "Sesli Onayı Dinle",
    b_share_btn: "X'te Paylaş", b_home: "Ana Sayfa", b_tx: "İşlemi Explorer'da Gör"
  },
  en: {
    nav_explore: "Explore", nav_create: "Create Bounty", nav_profile: "Profile", nav_connect: "Connect Wallet",
    nav_devnet: "Devnet", hero_badge: "Live on Solana Devnet",
    hero_title1: "Code-governed", hero_title2: "autonomous escrow.",
    hero_desc: "Say goodbye to human arbiters. Lock SOL, submit web proof, and get paid in seconds via smart contracts.",
    hero_btn: "Create Bounty",
    
    feat_1t: "Secure Escrow", feat_1d: "Reward amount is locked in Solana PDA vault.",
    feat_2t: "Web Proof", feat_2d: "Firecrawl API scrapes the target URL live.",
    feat_3t: "Instant Payment", feat_3d: "Locked SOL is transferred instantly without approval.",

    how_title: "How It Works?", how_desc: "A 4-step process governed entirely by code and AI, without human arbiters.",
    how_1t: "Create & Lock SOL", how_1d: "The employer locks the reward in a secure Solana escrow account via smart contract.",
    how_2t: "Submit Proof", how_2d: "The worker submits the URL of the webpage that meets the condition.",
    how_3t: "AI Verification", how_3d: "Firecrawl scrapes the page, Google Gemini checks if the content matches the rule.",
    how_4t: "Autonomous Payment", how_4d: "If AI says 'Yes', the locked SOL is instantly transferred to the worker's wallet.",
    explore_title: "Bounty Marketplace", explore_desc: "Explore open bounties, submit your proof, and earn instantly.", explore_search: "Search bounties...",
    explore_filter_ope: "Open", explore_filter_sub: "Verifying", explore_filter_all: "All", explore_empty: "No Bounties Found", explore_empty_desc: "There are no active bounties in this category.",
    create_title: "Create New Bounty", create_desc: "Set the reward and lock SOL in the autonomous vault.",
    create_rule: "Verification Rule", create_amount: "Reward (SOL)", create_verifier: "Authorized Verifier",
    create_btn: "Lock & Start Bounty", create_btn_busy: "Processing...",
    b_ope: "OPEN", b_sub: "PENDING VERIFICATION", b_rel: "PAID", b_can: "CANCELLED",
    b_prize: "Reward", b_vault: "Vault Balance", b_rule: "Bounty Rule", b_creator: "Employer", b_verifier: "Authorized Verifier", b_judge: "ProofBlink AI Judge",
    b_submit_title: "Submit Work", b_submit_desc: "Enter the URL of the webpage that meets the rule.", b_submit_btn: "Submit Bounty",
    b_owner_title: "This bounty is yours", b_owner_desc: "You cannot submit your own bounty. Wait for a worker or cancel it to get your SOL back.",
    b_cancel_btn: "Cancel Bounty & Refund", b_cancel_busy: "Cancelling...",
    b_verify_title: "Autonomous Verification Time", b_verify_desc: "System will scrape the URL. If verified, SOL goes to the worker.",
    b_verify_btn: "Verify & Pay Autonomously", b_verify_busy: "Verifying...",
    b_step1: "1. Scraping webpage...", b_step2: "2. AI analyzing content...", b_step3: "3. Signing smart contract...",
    b_paid_title: "Payment Successfully Completed", b_paid_desc: "Proof recorded on-chain and SOL transferred to winner.", b_voice_btn: "Listen Voice Approval",
    b_share_btn: "Share on X", b_home: "Home", b_tx: "View on Explorer"
  }
};