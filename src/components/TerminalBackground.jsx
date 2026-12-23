const STREAM_COLUMNS = [
  {
    id: 'col-recon',
    speedClass: 'terminal-stream-fast',
    hideOnMobile: false,
    lines: [
      'root@kali:~# nmap -sC -sV -T4 -p- 10.10.24.16 --min-rate 2500',
      'PORT     STATE SERVICE VERSION',
      '22/tcp   open  ssh     OpenSSH 9.2p1 Debian (protocol 2.0)',
      '80/tcp   open  http    nginx 1.24.0 (Ubuntu)',
      '3000/tcp open  ppp     Node.js Express / OWASP Juice Shop',
      'root@kali:~# ffuf -w /usr/share/wordlists/dirb/common.txt -u http://target/FUZZ -mc 200,301,403',
      '[Status: 200, Size: 4218, Words: 312] -> /rest/user/login',
      '[Status: 200, Size: 1894, Words: 144] -> /api/Challenges',
      '[Status: 403, Size: 153,  Words: 10]  -> /ftp/.htaccess',
      'root@kali:~# python3 diy_dirbuster.py -u http://10.10.24.16:3000 -w sec-paths.txt',
      '[+] 200 OK   /administration (discovered in 0.14s)',
      '[+] 200 OK   /assets/public/images/uploads/',
      '[+] 302 FOUND /redirect?to=https://github.com/Anuraag-Mahapatra',
      'root@kali:~# gobuster dns -d outr.ctf.local -w subdomains-top1million.txt',
      'Found: vault.outr.ctf.local [10.10.24.88]',
      'Found: neon-grid.outr.ctf.local [10.10.24.91]',
      'root@kali:~# ss -tulpn | grep LISTEN',
      'tcp  LISTEN 0 511 0.0.0.0:3000  0.0.0.0:* users:(("node",pid=1482,fd=21))',
      'tcp  LISTEN 0 128 0.0.0.0:8080  0.0.0.0:* users:(("python3",pid=2041,fd=5))',
    ],
  },
  {
    id: 'col-exploit',
    speedClass: 'terminal-stream-slow',
    hideOnMobile: true,
    lines: [
      'root@kali:~/engagements# curl -s -X POST http://localhost:3000/rest/user/login \\',
      '  -H "Content-Type: application/json" \\',
      '  -d \'{"email":"uvogin@juice-sh.op\'\\\'\'--","password":"1234"}\'',
      'HTTP/1.1 200 OK | Content-Type: application/json; charset=utf-8',
      '{"authentication":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...","bid":5}}',
      '[!] CWE-89 CONFIRMED: SQL comment truncated WHERE password clause',
      '[!] CWE-287 IMPACT: Targeted Account Takeover + JWT hash leak',
      'root@kali:~/engagements# sqlmap -r login_req.txt --dbs --batch --level=3',
      '[INFO] testing "SQLite inline comment bypass on JSON body parameter email"',
      '[INFO] JSON parameter email is vulnerable. Do you want to keep testing? [y/N]',
      'available tables [14]: Users, Baskets, Cards, Challenges, Feedbacks, Products',
      'root@kali:~/neon# node serial-bridge.js --port /dev/ttyACM0 --baud 9600',
      '[SERIAL] Arduino UNO connected :: Reactor Grid Sandbox ARMED',
      '[STAGE-1] Auth bypass detected -> TX: LED_OVERRIDE_GREEN',
      '[STAGE-2] UNION extraction complete -> TX: TURBINE_LOCK_RELEASED',
      'root@kali:~/crypto# openssl s_client -connect target:443 -tls1_3 -brief',
      'CONNECTION ESTABLISHED :: Protocol version: TLSv1.3 :: Ciphersuite: TLS_AES_256_GCM_SHA384',
      'root@kali:~/forensics# tshark -r capture.pcapng -Y "http.request.method == POST"',
    ],
  },
  {
    id: 'col-ctf',
    speedClass: 'terminal-stream-mid',
    hideOnMobile: true,
    lines: [
      'anuraag@outr:~/hackctf$ python3 server.py --port 8000 --threads 32',
      '[BOOT] HackCTF 2026 Arena Engine v2.4 initialized (60 challenges loaded)',
      '[HASH] Salted SHA-256 team registry verified :: 0 collisions',
      '[SANDBOX] Browser shell utilities active: grep, xxd, base64, strings, caesar',
      '[SCORE] Max arena score: 7100 pts :: Final Vault [300 pts] LOCKED',
      'anuraag@outr:~/bandit$ ssh bandit33@bandit.labs.overthewire.org -p 2220',
      '>> $0 :: escaped uppershell -> cat /etc/bandit_pass/bandit33 [33/33 COMPLETE]',
      'anuraag@outr:~/tools$ nikto -h http://10.10.24.16:3000 -Tuning 123bde',
      '+ Server: Express | X-Content-Type-Options header is not set',
      '+ /rest/user/login: Potential SQL injection vector flagged',
      'anuraag@outr:~/defense$ git diff auth/loginController.js',
      '- sequelize.query(`SELECT * FROM Users WHERE email = \'${email}\'`)',
      '+ UserModel.findOne({ where: { email: req.body.email } })',
      '+ await bcrypt.compare(req.body.password, user.password)',
      '[PATCH] Parameterized ORM binding verified :: SQLi vector neutralized',
      'anuraag@outr:~/sec$ sha256sum Login_Bypass.md',
      '9f84c2e10a77b3d1e042f68ab4119c8e  Login_Bypass.md [INTEGRITY OK]',
      'anuraag@outr:~/sec$ status --ready',
      '[OK] Portfolio telemetry online // Bhubaneswar, IN',
    ],
  },
];

function getLineClass(line, isDark) {
  const isPrompt = line.startsWith('root@') || line.startsWith('anuraag@');
  const isHighlight =
    line.startsWith('[!]') ||
    line.startsWith('[+]') ||
    line.startsWith('[OK]') ||
    line.startsWith('[PATCH]') ||
    line.startsWith('>>');

  if (isPrompt) {
    return isDark
      ? 'font-medium text-green-300'
      : 'font-medium text-green-950';
  }
  if (isHighlight) {
    return isDark ? 'text-emerald-400' : 'text-emerald-800';
  }
  return isDark ? 'text-green-500/90' : 'text-green-800/85';
}

export default function TerminalBackground({ paused, isDark = true }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        isDark ? 'bg-black' : 'bg-[#F3F6F4]'
      }`}
    >
      {/* Flowing Command Columns with Soft Top & Bottom Edge Fade */}
      <div
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
        className={`grid h-full w-full grid-cols-1 gap-6 px-4 lg:grid-cols-3 lg:px-8 ${
          isDark ? 'opacity-35' : 'opacity-[0.34]'
        }`}
      >
        {STREAM_COLUMNS.map((col) => (
          <div
            key={col.id}
            className={`relative h-full overflow-hidden ${
              col.hideOnMobile ? 'hidden lg:block' : 'block'
            }`}
          >
            <div
              className={`terminal-stream-track ${col.speedClass} ${
                paused ? 'terminal-stream-paused' : ''
              } font-['Geist_Mono',ui-monospace,monospace] text-[12px] leading-6 tracking-[-0.01em]`}
            >
              {[0, 1].map((dup) => (
                <div key={`${col.id}-loop-${dup}`} className="space-y-1.5 pb-6">
                  {col.lines.map((line, idx) => (
                    <p
                      key={`${col.id}-${dup}-${idx}`}
                      className={`truncate whitespace-nowrap ${getLineClass(
                        line,
                        isDark
                      )}`}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Subtle Scanlines */}
      <div
        className={`scanlines absolute inset-0 ${
          isDark ? 'opacity-20' : 'opacity-15'
        }`}
      />

      {/* Center Reading Corridor Veil: Softens Behind Main Copy, Leaves Margins Clear */}
      <div
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 62% 72% at 50% 50%, rgba(0, 0, 0, 0.68) 0%, rgba(0, 0, 0, 0.32) 65%, rgba(0, 0, 0, 0.08) 100%)'
            : 'radial-gradient(ellipse 62% 72% at 50% 50%, rgba(243, 246, 244, 0.72) 0%, rgba(243, 246, 244, 0.34) 65%, rgba(243, 246, 244, 0.08) 100%)',
        }}
        className="absolute inset-0"
      />
    </div>
  );
}