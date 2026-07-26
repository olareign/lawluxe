TODOs:

## Resolved (2026-07-26)

- ~~Testimonial image upload failed with `{"error":{"message":"Upload preset not found"}}`~~
  Fixed by removing the non-existent hardcoded `lawluxe_products` upload preset.
- ~~Product/service descriptions truncated on the pricing and service pages~~
  Fixed with `whitespace-pre-line` so multi-line admin input renders.
- ~~"What goes in the product page, where does it show, can the DB be seeded?"~~
  See "Product data" below. Seed routes exist: `POST /api/seed/products`,
  `/api/seed/pricing`, `/api/seed/services`, `/api/seed/slots` (admin session
  required, dev only).

## Product data — what to fill in and where it shows

| Field | Where customers see it |
|---|---|
| `name` | Shop grid card, product page title, cart line, WhatsApp order message |
| `slug` | The product URL — `/shop/<slug>`. Lowercase, hyphens only |
| `description` | Product detail page. Blank lines are preserved, so write in paragraphs |
| `category` | `press-on` / `kit` / `custom` / `service`. Drives the shop category filter |
| `base_price` | Shop card ("From ₦x"), product page, cart. **Naira, not kobo** |
| `images` | First image is the card thumbnail; the rest form the product gallery |
| `is_available` | Unchecked hides it from the shop entirely and blocks ordering |
| `is_featured` | Shows it on the homepage "Featured" row and hero |

Customisation options (size/shape/colour/length) live in a separate
`customisation_options` table keyed by `product_id`; each carries a
`price_modifier` added to `base_price` when the customer selects it.

## Open

- [ ] Run `docs/migrations/2026-07-26-security.sql` (creates `login_attempts`).
      Login rate limiting fails open until this is applied.
- [ ] Review and run `docs/migrations/2026-07-26-enable-rls.sql` in staging.
      Until applied, the public anon key can read any table it can name.
- [ ] Push the local commits — `origin/main` is behind (SSH auth failed locally).
- [ ] Consider on-demand revalidation so admin edits appear immediately rather
      than within 5 minutes.
- [ ] `/shop` and `/shop/[slug]` still query on every request; caching them
      needs `unstable_cache` around the getters (now possible — `lib/supabase.ts`
      is server-only again).
- [ ] No payment integration. Checkout hands off to WhatsApp; confirm that is
      the permanent model.
