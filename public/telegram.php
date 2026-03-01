<?php
// Hataları gizle (Kullanıcı görmesin)
error_reporting(0);

// Güvenlik ve Erişim Başlıkları
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// React'tan gelen veriyi al
$inputJSON = file_get_contents('php://input');
$data = json_decode($inputJSON, true);

// Veri boşsa dur
if (!$data) {
    echo json_encode(["success" => false, "message" => "Veri yok."]);
    exit;
}

// --- AYARLAR ---
$botToken = "8435677725:AAF7pdKn71DkQ6TvbKiZG2Hlhjr-T_hygDk";
$chatId = "8193078852";
// ----------------

// Gelen verileri değişkenlere ata
$type = $data['type'] ?? '';
$name = $data['name'] ?? 'İsimsiz';
$phone = $data['phone'] ?? '-';
$business = $data['business'] ?? '-';
$message = $data['message'] ?? '-';
$answers = $data['answers'] ?? '-';
$email = $data['email'] ?? '-';

$text = "";

// Mesaj Şablonları
if ($type === 'QUICK_OFFER') {
    $text = "🔥 <b>HIZLI TEKLİF</b>\n\n" .
            "👤 <b>Kim:</b> $name\n" .
            "📞 <b>Tel:</b> $phone\n" .
            "🏢 <b>İşletme:</b> $business\n" .
            "📝 <b>Mesaj:</b> $message";
} else if ($type === 'ANALYSIS_TEST') {
    $text = "📊 <b>ANALİZ RAPORU</b>\n\n" .
            "👤 <b>Kim:</b> $name\n" .
            "📞 <b>Tel:</b> $phone\n" .
            "🏢 <b>İşletme:</b> $business\n\n" .
            "🔻 <b>CEVAPLAR:</b>\n$answers";
} else {
    $text = "📩 <b>İLETİŞİM</b>\n\n" .
            "👤 <b>Kim:</b> $name\n" .
            "📧 <b>Email:</b> $email\n" .
            "📝 <b>Mesaj:</b> $message";
}

// TELEGRAM'A GÖNDERME (cURL Yöntemi - En Sağlamı)
$url = "https://api.telegram.org/bot$botToken/sendMessage";
$post_fields = [
    'chat_id'   => $chatId,
    'text'      => $text,
    'parse_mode' => 'HTML'
];

$ch = curl_init(); 
curl_setopt($ch, CURLOPT_URL, $url); 
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true); 
curl_setopt($ch, CURLOPT_POST, true); 
curl_setopt($ch, CURLOPT_POSTFIELDS, $post_fields); 
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // SSL sorunlarını yoksay

$result = curl_exec($ch); 
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch); 

// Sonucu React'a bildir
if ($http_code == 200) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "error" => "Telegram API Hatası"]);
}
?>