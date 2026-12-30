<?php
declare(strict_types=1);

session_start();

$pages = [
    'contact' => 'contact.html',
    'involved' => 'involved.html',
    'newsletter' => 'index.html',
];

$form = preg_replace('/[^a-z]/', '', strtolower((string) ($_POST['form'] ?? '')));
$back = $pages[$form] ?? 'contact.html';

function go(string $page, string $flag): void
{
    header('Location: ' . $page . '?sent=' . $flag);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html');
    exit;
}

if (trim((string) ($_POST['company'] ?? '')) !== '') {
    go($back, '1');
}

$now = time();
if (!empty($_SESSION['bagh_mail']) && $now - (int) $_SESSION['bagh_mail'] < 20) {
    go($back, '0');
}

function clean(string $key, int $max, bool $keepBreaks = false): string
{
    $value = trim((string) ($_POST[$key] ?? ''));
    $value = str_replace("\0", '', $value);
    if ($keepBreaks) {
        $value = str_replace(["\r\n", "\r"], "\n", $value);
    } else {
        $value = str_replace(["\r", "\n"], ' ', $value);
    }
    return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
}

$configPath = __DIR__ . '/mail-config.php';
$config = is_file($configPath) ? require $configPath : [];
$to = (string) ($config['to'] ?? '');
$from = (string) ($config['from'] ?? '');
$fromName = clean_header((string) ($config['from_name'] ?? 'Bagh Foundation'));

$email = clean('email', 200);
$name = clean('name', 120);
$interest = clean('interest', 80);
$office = clean('office', 80);
$note = clean('note', 4000, true);
$message = clean('message', 4000, true);

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
    go($back, '0');
}

if ($form === 'contact' && $message === '') {
    go($back, '0');
}
if ($form === 'involved' && $name === '') {
    go($back, '0');
}

$subjects = [
    'contact' => 'Website message',
    'involved' => 'Partnership interest',
    'newsletter' => 'Newsletter signup',
];
$subject = $subjects[$form] ?? 'Website message';

$body = implode("\n", array_filter([
    'Form: ' . $form,
    $name !== '' ? 'Name: ' . $name : '',
    'Email: ' . $email,
    $interest !== '' ? 'Interest: ' . $interest : '',
    $office !== '' ? 'Office: ' . $office : '',
    $note !== '' ? "Note:\n" . $note : '',
    $message !== '' ? "Message:\n" . $message : '',
]));

$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: ' . $fromName . ' <' . $from . '>',
    'Reply-To: ' . $email,
]);

$sent = mail($to, $subject, $body, $headers, '-f' . $from);
if ($sent) {
    $_SESSION['bagh_mail'] = $now;
}
go($back, $sent ? '1' : '0');

function clean_header(string $value): string
{
    return trim(str_replace(["\r", "\n", "\0"], '', $value));
}
