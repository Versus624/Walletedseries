import { getUncachableStripeClient } from './stripeClient';

async function seedApplicationFee() {
  const stripe = await getUncachableStripeClient();

  const products = await stripe.products.search({ query: "name:'Walleted ATL Application Fee'" });
  if (products.data.length > 0) {
    console.log('Application Fee product already exists:', products.data[0].id);
    const prices = await stripe.prices.list({ product: products.data[0].id, active: true });
    console.log('Price ID:', prices.data[0]?.id);
    return;
  }

  const product = await stripe.products.create({
    name: 'Walleted ATL Application Fee',
    description: 'One-time $25 application fee for the Walleted ATL workshop series',
    metadata: {
      type: 'application_fee',
    },
  });

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 2500,
    currency: 'usd',
  });

  console.log('Created product:', product.id);
  console.log('Created price:', price.id);
}

seedApplicationFee().catch(console.error);
