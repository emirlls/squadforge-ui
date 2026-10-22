# squadforge-ui

SquadForge API (`squadforge-admin-api`) için React arayüzü: takım kur, davet linkiyle kadroyu topla, gerçek dizilişlerle sahayı diz, yetenekleri takım oylasın, rakip teknik direktöre meydan oku.

## Teknolojiler

| Alan | Seçim |
| --- | --- |
| Derleme | Vite 8, TypeScript 6 (strict) |
| UI | React 19, Tailwind CSS 4, Radix (dialog, menü, tooltip, switch), lucide ikonları, sonner bildirimleri |
| Yönlendirme | React Router 8 (data router, sayfa bazlı code-splitting) |
| Sunucu durumu | TanStack Query 5 |
| HTTP | axios (token yenileme ve ABP hata ayrıştırma interceptor'ları) |
| Oturum | zustand (localStorage'da kalıcı, sekmeler arası senkron) |
| Formlar | react-hook-form + zod |
| Gerçek zamanlı | @microsoft/signalr |
| Sürükle-bırak | @dnd-kit/core |
| i18n | i18next (tr / en, tip güvenli anahtarlar) |
| Test | Vitest |

## Çalıştırma

Önce API'yi ve altyapısını başlat (`squadforge-admin-api`):

```bash
docker compose up -d
```

```bash
dotnet run --project host/SquadForge.HttpApi.Host
```

Sonra arayüzü:

```bash
npm install
```

```bash
npm run dev
```

Arayüz `http://localhost:5173` adresinde açılır. API bu origin'e CORS izni verir (`App:CorsOrigins`) ve davet linklerini buraya üretir (`SquadForge:Links:ClientAppUrl`). Seed edilen yönetici: `admin` (şifre API'nin `appsettings.json` → `Seed:AdminPassword` değeri).

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu (5173) |
| `npm run build` | Tip kontrolü + production build (`dist/`) |
| `npm run typecheck` | Yalnızca tip kontrolü |
| `npm run lint` | ESLint (React Compiler kuralları dahil) |
| `npm test` | Birim testleri |

### Ortam değişkenleri

`.env.example` dosyasına bak. Varsayılanlar yerel geliştirme içindir. Production build `.env.production` dosyasını kullanır; `VITE_API_BASE_URL` boşsa ya da `https://` ile başlamıyorsa `npm run build` hata verir.

| Değişken | Varsayılan |
| --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:44380` |
| `VITE_OAUTH_CLIENT_ID` | `SquadForge_App` |
| `VITE_OAUTH_SCOPE` | `SquadForge offline_access` |

## Mimari

```
src/
├── app/                 # Uygulama kabuğu: provider'lar, router, guard'lar, layout'lar, durum sayfaları
├── shared/              # Özellikten bağımsız altyapı
│   ├── api/             # axios istemcisi, ApiError, sayfalama tipleri
│   ├── auth/            # OpenIddict istemcisi, oturum deposu, token yöneticisi
│   ├── config/          # env, rota yolları
│   ├── domain/          # API enum'ları ve yetki adları
│   ├── i18n/            # tr/en çeviriler
│   ├── hooks/ lib/ ui/  # yardımcılar ve tasarım sistemi bileşenleri
└── features/            # Her özellik: types.ts, api.ts, queries.ts, components/, pages/
    ├── auth             # giriş, kayıt, profil, yetki hook'ları, <Can>
    ├── teams            # takımlar, kadro kartları, yetenek radarı, ayarlar, logo
    ├── invitations      # davet linkleri ve /join/team/:token
    ├── lineups          # saha editörü, akıllı öneri (model/ saf ve test edilir)
    ├── polls            # yetenek oylaması, maç sonu anketi, oy pusulası, sonuçlar
    ├── matches          # meydan okuma, skorbord, kadro bildirimi, skor onayı, /join/match/:token
    ├── statistics       # takım ve maç istatistikleri
    ├── lookups          # sunucu tarafından yerelleştirilmiş enum adları, dizilişler
    ├── realtime         # SignalR bağlantısı, olay → önbellek eşlemesi
    ├── dashboard        # genel bakış
    └── admin            # kullanıcılar, roller, yetki düzenleyici (model/ saf ve test edilir), tüm takımlar
```

Bağımlılık yönü: `app → features → shared`. `shared` hiçbir özelliğe bağımlı değildir; özellikler birbirinin yalnızca `types`, `api`, `queries` ve bileşenlerini kullanır.

## Kimlik doğrulama ve yetkilendirme

- **Giriş:** OpenIddict password grant (`POST /connect/token`, `scope=SquadForge offline_access`). Kayıt `POST /api/account/register` ile yapılır, otomatik giriş yapılmaz: hesap, `send-email-confirmation` ile gönderilen `/confirm-email` bağlantısı açılana kadar giriş yapamaz. Kayıt sayfasındaki `returnUrl` (ör. davet linki) bu bağlantıya taşınır ve doğrulamadan sonraki girişte kullanılır.
- **Token yenileme:** Erişim token'ı bitmeden 60 sn önce `refresh_token` grant ile yenilenir. Eşzamanlı istekler tek yenileme isteğini paylaşır; sekmeler arası Web Locks ile sıralanır (OpenIddict refresh token'ları döndürür, aynı token iki kez kullanılmaz). 401 alan istek bir kez yenilenmiş token ile tekrar denenir; yenileme reddedilirse oturum biter ve kullanıcı `returnUrl` ile giriş sayfasına döner.
- **Çıkış:** Oturum önce yerelde kapanır, sonra erişim ve yenileme token'ları `/connect/revocat` ile iptal edilir.
- **Yetkiler:** `/api/abp/application-configuration` → `auth.grantedPolicies`. API her endpoint'te `[Authorize(...)]` uygular; arayüz aynı yetkilerle rota guard'ları (`RequirePermission`), sekmeleri ve butonları (`<Can>`, `usePermissions`) yönetir. Teknik direktörlük gibi alan kuralları (ör. yalnızca TD diziliş düzenler) yetkiyle birlikte kontrol edilir.
- **Hatalar:** ABP'nin `{ error: { code, message, validationErrors } }` gövdesi `ApiError`'a çevrilir; mesajlar `Accept-Language` sayesinde seçili dilde gelir. Mutation'lar başarı/hata bildirimlerini merkezi olarak `meta` ile gösterir.

| Rota | Gerekli yetki |
| --- | --- |
| `/teams`, `/teams/:id` | `SquadForge.Teams.Default` |
| `/teams/:id/lineups` | `SquadForge.Lineups.Default` |
| `/teams/:id/polls` | `SquadForge.Polls.Default` |
| `/teams/:id/matches`, `/join/match/:token` | `SquadForge.Matches.Default` |
| `/teams/:id/stats` | `SquadForge.Statistics.Default` |
| `/teams/:id/settings` | `SquadForge.Teams.Update` + teknik direktör |
| `/admin/users` | `AbpIdentity.Users` (oluştur/düzenle/sil/rol ata/yetkiler için alt izinler) |
| `/admin/roles` | `AbpIdentity.Roles` (alt izinler + `ManagePermissions`) |
| `/admin/teams` | `SquadForge.Teams.ViewAll` |
| `/join/team/:token` | Anonim önizleme; katılmak için giriş + `SquadForge.TeamInvitations.Accept` |

### Platform yönetimi

`admin` rolündeki kullanıcılar kenar menüdeki **Yönetim** bölümünden:

- **Kullanıcılar:** arama ve sayfalama, kullanıcı oluşturma (varsayılan rol önceden seçili gelir), düzenleme, pasife alma, rol atama, silme (kendi hesabı hariç).
- **Roller:** rol oluşturma/düzenleme, varsayılan ve herkese açık işaretleri; sistem rolleri (`admin`) yeniden adlandırılamaz ve silinemez.
- **Yetki düzenleyici:** bir rolün ya da kullanıcının izinleri gruplara göre, sunucunun yerelleştirdiği adlarla listelenir. Alt izin üst izniyle birlikte verilir, üst izin kaldırılınca alt izinler de kalkar; kullanıcıya rolünden gelen izinler kilitli ("Rolden geliyor") gösterilir. Yalnızca değişen izinler gönderilir; kendi izinlerini değiştiren yöneticinin yetkileri hemen yenilenir.

## Gerçek zamanlı

Oturum açıkken `/signalr-hubs/squad-forge` hub'ına bağlanılır (WebSocket, token `access_token` query parametresinde). Hub kullanıcıyı takımlarının gruplarına ekler; yeni katılınan takım için `JoinTeam` çağrılır. Her sunucu olayı ilgili React Query önbelleğini geçersiz kılar (`features/realtime/handlers.ts`), önemli olanlar bildirim olarak gösterilir: oyuncu katıldı, oylama açıldı/sonuçlandı, oy sayısı (canlı), meydan okuma kabul edildi, rakip skor girdi, maç tamamlandı/iptal edildi. Yeniden bağlanınca kaçırılan olaylar için tüm sorgular tazelenir.

## Diziliş editörü

Sahadaki her değişiklik anında ve sırayla kaydedilir: tek mevkiye kadro dışından oyuncu koymak/mevkiyi boşaltmak `PUT .../slots/{index}`, takas, yedek, kaptan, diziliş değişimi ve öneri uygulaması tam `PUT` ile gider. Kaydedilen sonuç (mevki reytingleri, takım gücü, tam kadro) sunucudan gelir. Diziliş değiştirirken oyuncular aynı hattaki en yakın mevkiye taşınır. Sürükle-bırakın yanında her mevkiye tıklayıp uygunluk sırasına göre oyuncu seçilebilir (mobil ve klavye için).
