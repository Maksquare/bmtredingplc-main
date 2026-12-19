const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envPath = ['.env.production', '.env.local', '.env']
  .map((f) => path.resolve(__dirname, '..', f))
  .find((p) => fs.existsSync(p));
if (!envPath) {
  throw new Error('Missing environment file (.env.production, .env.local, or .env)');
}
const dotenv = fs.readFileSync(envPath, 'utf8');
const env = Object.fromEntries(
  dotenv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const idx = l.indexOf('=');
      const key = l.slice(0, idx).trim();
      const val = l
        .slice(idx + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '');
      return [key, val];
    })
);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY
);

const assetBase = (
  env.CPANEL_REMOTE_PUBLIC_BASE_URL ||
  'https://bmtradingplc.com/assets/uploads'
).replace(/\/+$/, '');

async function runSeed() {
  console.log('--- Seeding Supabase Database for bmtradingplc ---');
  console.log(`Using asset base: ${assetBase}`);

  // Remove legacy template placeholder products, categories & partners if still present
  const legacyProductIds = ['prod-3', 'prod-4', 'prod-5', 'prod-6', 'prod-7'];
  const legacyCategoryIds = ['cat-3', 'cat-4', 'cat-5', 'cat-6', 'cat-7'];
  const legacyPartnerIds = ['part-5', 'part-6'];
  await supabase.from('products').delete().in('id', legacyProductIds);
  await supabase.from('categories').delete().in('id', legacyCategoryIds);
  await supabase.from('partners').delete().in('id', legacyPartnerIds);

  // 1. Categories
  const categories = [
    {
      id: 'cat-1',
      name: 'Safarian',
      slug: 'safarian',
      description:
        'Versatile precision wood panels manufactured at our Werabe facility in 4 calibrated thicknesses (03mm, 06mm, 08mm, and 12mm).',
      image_url: `${assetBase}/products/safarian-main.jpg`,
      order_index: 1,
      is_active: true,
    },
    {
      id: 'cat-2',
      name: 'Plywood',
      slug: 'plywood',
      description:
        'Heavy-duty structural and furniture plywood crafted in 16mm and our signature 18mm Special Product thickness.',
      image_url: `${assetBase}/products/plywood-18mm-special.jpg`,
      order_index: 2,
      is_active: true,
    },
  ];

  const { error: catErr } = await supabase.from('categories').upsert(categories, { onConflict: 'id' });
  if (catErr) throw new Error(`Categories error: ${catErr.message}`);
  console.log('✅ Seeded ' + categories.length + ' categories');

  // 2. Products
  const products = [
    {
      id: 'prod-1',
      name: 'Safarian',
      slug: 'safarian',
      short_description:
        'Precision commercial board engineered in four calibrated thicknesses — 03mm, 06mm, 08mm, and 12mm.',
      description:
        'Manufactured at our facility in Central Ethiopia, Silte Zone/ስልጤ ዞን, Werabe City, bmtradingplc Safarian sheets provide uniform flatness and clean cutting across 03mm, 06mm, 08mm, and 12mm thicknesses.',
      category_id: 'cat-1',
      images: [
        `${assetBase}/products/safarian-workshop.jpg`,
        `${assetBase}/products/safarian-main.jpg`,
        `${assetBase}/products/safarian-detail.jpg`,
        `${assetBase}/products/safarian-tiered.jpg`,
      ],
      specs: {
        thickness: '03mm, 06mm, 08mm, 12mm',
        standard_size: '1220 x 2440 mm (4ft x 8ft)',
        grade: 'Commercial & Furniture Joinery Grade',
        glue_type: 'Moisture-Resistant Interior & Structural Bond',
        core_species: 'Selected Seasoned Plantation Hardwood',
        surface_finish: 'Smooth Factory-Sanded Face',
        origin: 'Central Ethiopia, Silte Zone/ስልጤ ዞን, Werabe City',
      },
      applications: [
        '03mm & 06mm: Wardrobe backs, drawer bottoms, and lightweight linings',
        '08mm: Cabinet shelving frames and interior partition substrates',
        '12mm: Modular furniture carcasses and cabinetry builds',
      ],
      is_featured: true,
      status: 'published',
      pdf_url: '/specs/safarian-specsheet.pdf',
    },
    {
      id: 'prod-2',
      name: 'Plywood',
      slug: 'plywood',
      short_description:
        'Heavy-duty structural and furniture plywood in 16mm and our flagship 18mm Special Product thickness.',
      description:
        'Engineered for heavy structural load capacity and superior screw retention, bmtradingplc Plywood is produced in 16mm and our flagship 18mm Special Product editions at our Werabe factory.',
      category_id: 'cat-2',
      images: [
        `${assetBase}/products/plywood-18mm-special.jpg`,
        `${assetBase}/products/plywood-16mm-stack.jpg`,
      ],
      specs: {
        thickness: '16mm, 18mm (Special Product)',
        standard_size: '1220 x 2440 mm (4ft x 8ft)',
        grade: 'Heavy Structural & Signature Furniture Grade',
        glue_type: 'High-Bond Structural Adhesive',
        core_species: 'Cross-Laminated Dense Hardwood Veneers',
        surface_finish: 'Calibrated Smooth Face (18mm Special Edition)',
        origin: 'Central Ethiopia, Silte Zone/ስልጤ ዞን, Werabe City',
      },
      applications: [
        '18mm Special Product: Heavy wardrobe doors, executive desks & structural framing',
        '16mm: Solid cabinet carcasses and heavy carpentry works',
        'Commercial interior construction and luxury furniture workshops',
      ],
      is_featured: true,
      status: 'published',
      pdf_url: '/specs/plywood-18mm-special.pdf',
    },
  ];

  const { error: prodErr } = await supabase.from('products').upsert(products, { onConflict: 'id' });
  if (prodErr) throw new Error(`Products error: ${prodErr.message}`);
  console.log('✅ Seeded ' + products.length + ' products');

  // 3. Partners
  const partners = [
    {
      id: 'part-1',
      name: 'MIDROC Investment Group',
      category: 'Commercial & Civil Development',
      initials: 'MIG',
      logo_url: `${assetBase}/company/midroc.jpg`,
      website_url: 'https://www.midrocinvestmentgroup.com',
      order_index: 1,
      is_active: true,
    },
    {
      id: 'part-2',
      name: 'Mina Furniture',
      category: 'Commercial & Home Furniture',
      initials: 'MF',
      logo_url: `${assetBase}/company/mina-furniture.jpg`,
      website_url: 'https://minafurnitureet.com',
      order_index: 2,
      is_active: true,
    },
    {
      id: 'part-3',
      name: 'Warit Furniture',
      category: 'Fine Joinery & Interiors',
      initials: 'WF',
      logo_url: `${assetBase}/company/warit-furniture.png`,
      website_url: 'https://www.warytwoodworks.com',
      order_index: 3,
      is_active: true,
    },
    {
      id: 'part-4',
      name: 'Classic Furniture',
      category: 'Bespoke Cabinetry & Furnishings',
      initials: 'CF',
      logo_url: `${assetBase}/company/classic-furniture.jpg`,
      website_url: 'https://www.instagram.com/classic_furniture_ethio/',
      order_index: 4,
      is_active: true,
    },
  ];

  let { error: partErr } = await supabase.from('partners').upsert(partners, { onConflict: 'id' });
  if (partErr && partErr.message.includes('logo_url')) {
    const partnersWithoutLogo = partners.map(({ logo_url: _omit, ...rest }) => rest);
    const retryPart = await supabase.from('partners').upsert(partnersWithoutLogo, { onConflict: 'id' });
    partErr = retryPart.error;
  }
  if (partErr) throw new Error(`Partners error: ${partErr.message}`);
  console.log('✅ Seeded ' + partners.length + ' partners');

  // 4. Testimonials
  const testimonials = [
    {
      id: 'test-1',
      client_name: 'Procurement & Construction Directorate',
      company: 'MIDROC Investment Group',
      role: 'Major Developments Division',
      content:
        "Large-scale developments demand timber supply partners who deliver uniform thickness and structural strength without fail. bmtradingplc's 18mm special plywood and consistent dispatch from Werabe to our Addis Ababa sites have kept our finishing and carpentry schedules running smoothly.",
      rating: 5,
      avatar_url: `${assetBase}/company/midroc.jpg`,
      project_type: 'Commercial & Residential Developments',
      is_active: true,
    },
    {
      id: 'test-2',
      client_name: 'Production & Joinery Management',
      company: 'Mina Furniture',
      role: 'Manufacturing Operations',
      content:
        'In fine furniture production, every millimeter of board calibration counts. Whether we are working with 3mm and 6mm Safarian boards for clean cabinet backing or building full carcasses with 12mm and 18mm plywood, bmtradingplc sheets cut cleanly and arrive reliably.',
      rating: 5,
      avatar_url: `${assetBase}/company/mina-furniture.jpg`,
      project_type: 'Series & Custom Furniture Line',
      is_active: true,
    },
    {
      id: 'test-3',
      client_name: 'Workshop & Design Leadership',
      company: 'Classic Furniture',
      role: 'Craftsmanship & Finishing Team',
      content:
        "Our clients expect heirloom-grade wardrobes, dining sets, and architectural woodwork that stay flat for decades. bmtradingplc's 18mm special plywood has become the trusted backbone of our workshop.",
      rating: 5,
      avatar_url: `${assetBase}/company/classic-furniture.jpg`,
      project_type: 'Bespoke Luxury Cabinetry',
      is_active: true,
    },
  ];

  const { error: testErr } = await supabase
    .from('testimonials')
    .upsert(testimonials, { onConflict: 'id' });
  if (testErr) throw new Error(`Testimonials error: ${testErr.message}`);
  console.log('✅ Seeded ' + testimonials.length + ' testimonials');

  // 5. Media Assets (cPanel images)
  const websiteMedia = [
    ['media-cpanel-1', 'safarian-main.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-2', 'safarian-detail.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-3', 'safarian-tiered.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-4', 'safarian-workshop.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-5', 'plywood-16mm-stack.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-6', 'plywood-18mm-special.jpg', 'products', 'image/jpeg'],
    ['media-cpanel-7', 'midroc.jpg', 'company', 'image/jpeg'],
    ['media-cpanel-8', 'mina-furniture.jpg', 'company', 'image/jpeg'],
    ['media-cpanel-9', 'warit-furniture.png', 'company', 'image/png'],
    ['media-cpanel-10', 'classic-furniture.jpg', 'company', 'image/jpeg'],
    ['media-cpanel-11', 'ame-prime-logo.png', 'company', 'image/png'],
    ['media-cpanel-12', 'logo.png', 'company', 'image/png'],
  ].map(([id, filename, folder, file_type]) => {
    const localPath = path.resolve(__dirname, '..', 'public', 'assets', 'uploads', folder, filename);
    const file_size = fs.existsSync(localPath) ? fs.statSync(localPath).size : 0;
    return {
      id,
      filename,
      file_url: `${assetBase}/${folder}/${filename}`,
      file_type,
      file_size,
      folder,
    };
  });

  const { error: mediaErr } = await supabase
    .from('media_assets')
    .upsert(websiteMedia, { onConflict: 'id' });
  if (mediaErr) throw new Error(`Media assets error: ${mediaErr.message}`);
  console.log('✅ Seeded ' + websiteMedia.length + ' cPanel media_assets records');

  // 6. Site Settings (update existing row if present instead of inserting duplicate)
  const { data: existingSettings } = await supabase
    .from('site_settings')
    .select('id')
    .limit(1)
    .maybeSingle();

  const fullSettings = {
    company_name: 'bmtradingplc',
    legal_name: 'bmtradingplc',
    tagline: 'Safarian Boards & Structural Plywood Solutions',
    description:
      'Over 10 years supplying Safarian boards (03mm, 06mm, 08mm, 12mm) and precision Plywood (16mm and 18mm special product) from our Werabe factory and Addis Ababa office.',
    contact_email: 'info@bmtradingplc.com',
    sales_email: 'sales@bmtradingplc.com',
    phone: '+251911247821',
    phone_display: '0911 247 821',
    secondary_phone: '0911 221 261',
    tertiary_phone: '0910 953 373',
    whatsapp: '+251911247821',
    telegram: '+251911247821',
    street_address: 'Addis Ababa, Ayer Tena, Shamo Tower, 3rd Floor',
    factory_address: 'Central Ethiopia, Silte Zone/ስልጤ ዞን, Werabe City',
    city: 'Addis Ababa',
    region: 'Addis Ababa',
    country: 'Ethiopia',
    business_hours: 'Monday – Saturday: 08:30 – 17:30 (EAT)',
    years_experience: 10,
    major_clients_count: 200,
  };

  let { error: setErr } = existingSettings
    ? await supabase.from('site_settings').update(fullSettings).eq('id', existingSettings.id)
    : await supabase.from('site_settings').insert(fullSettings);

  if (setErr && /column|schema cache/i.test(setErr.message)) {
    const {
      secondary_phone: _s,
      tertiary_phone: _t,
      factory_address: _f,
      ...compatSettings
    } = fullSettings;
    const retrySet = existingSettings
      ? await supabase.from('site_settings').update(compatSettings).eq('id', existingSettings.id)
      : await supabase.from('site_settings').insert(compatSettings);
    setErr = retrySet.error;
  }

  if (setErr) throw new Error(`Site Settings error: ${setErr.message}`);
  console.log('✅ Updated site_settings');

  console.log('🎉 ALL SUPABASE DATA POPULATED SUCCESSFULLY!');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
