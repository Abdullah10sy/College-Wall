const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://lynwfgobdpsjgigccrlr.supabase.co';
const supabaseKey = 'sb_publishable_fnysTSkkCM1lBuA8AfYtLQ_s5sOHgAH';
const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  console.log("Checking buckets...");
  const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
  if (bucketError) console.error("Buckets error:", bucketError);
  else console.log("Buckets:", buckets.map(b => b.name));

  console.log("\nChecking tables (by attempting to select from common names)...");
  for (const table of ['users', 'memories', 'events', 'photos', 'videos', 'wall']) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (!error) {
      console.log(`Table exists: ${table}`);
    }
  }
}

inspect();
