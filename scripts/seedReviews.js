require('dotenv').config();
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
});

const dynamoDB = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.REVIEWS_TABLE || 'sentiment-analysis-api-2-reviews-dev';

/**
 * 100 realistic restaurant reviews covering various subjects
 */
const reviews = [
  // Staff Behavior - Positive (15)
  { reviewText: "The staff was incredibly friendly and attentive throughout our meal. Best service I've experienced!" },
  { reviewText: "Our waiter went above and beyond to accommodate our dietary restrictions. Excellent staff!" },
  { reviewText: "The manager personally checked on us multiple times. Such professional and caring service." },
  { reviewText: "Staff members were knowledgeable about the menu and gave great recommendations." },
  { reviewText: "The team here is amazing! They made my birthday celebration so special with their warm hospitality." },
  { reviewText: "Quick service with a smile. The staff really knows how to make you feel welcome." },
  { reviewText: "Impressed by how well-trained and courteous all the staff members were." },
  { reviewText: "The servers were patient with our kids and very accommodating." },
  { reviewText: "Staff remembered us from our last visit. That personal touch makes a huge difference!" },
  { reviewText: "Every staff member we interacted with was polite and professional." },
  { reviewText: "The hostess was so welcoming and the servers maintained that warmth throughout." },
  { reviewText: "Fantastic customer service! The staff really cares about the dining experience." },
  { reviewText: "Our server gave us space when we needed it and was attentive when we had requests. Perfect balance!" },
  { reviewText: "The staff handled a busy evening with grace and efficiency. Very impressed!" },
  { reviewText: "Everyone from the valet to the waitstaff was courteous and helpful." },

  // Staff Behavior - Negative (5)
  { reviewText: "Waited 15 minutes to be acknowledged by staff. Very poor service." },
  { reviewText: "Our waiter was rude and seemed annoyed by our questions about the menu." },
  { reviewText: "Staff seemed understaffed and overwhelmed. Long waits for everything." },
  { reviewText: "The server forgot our order twice. Not acceptable for a restaurant of this caliber." },
  { reviewText: "Unfriendly staff who made us feel like we were bothering them." },

  // Cleanliness - Positive (10)
  { reviewText: "Spotlessly clean restaurant. You can tell they take hygiene seriously." },
  { reviewText: "The restrooms were immaculate, which speaks volumes about the overall cleanliness." },
  { reviewText: "Everything from the tables to the floors was pristine. Very well maintained!" },
  { reviewText: "Impressed by the cleanliness of the open kitchen. You can watch them cook with confidence." },
  { reviewText: "Clean plates, clean silverware, clean environment. Perfect!" },
  { reviewText: "The restaurant sparkles! Clearly they have high standards for cleanliness." },
  { reviewText: "Tables were sanitized between guests. Great to see proper hygiene practices." },
  { reviewText: "Not a speck of dust anywhere. This place is exceptionally clean." },
  { reviewText: "The kitchen area visible from our seat looked spotless and organized." },
  { reviewText: "Clean and well-maintained facilities throughout the restaurant." },

  // Cleanliness - Negative (5)
  { reviewText: "Found hair in my food. Absolutely disgusting and unacceptable!" },
  { reviewText: "Tables were sticky and the floor looked like it hadn't been swept in days." },
  { reviewText: "The restroom was dirty with no soap. Major hygiene concerns." },
  { reviewText: "Noticed flies near the kitchen area. Not very sanitary." },
  { reviewText: "Our table wasn't properly cleaned before we sat down. Still had crumbs from previous guests." },

  // Taste/Food Quality - Positive (20)
  { reviewText: "The pasta was absolutely divine! Best Italian food outside of Italy." },
  { reviewText: "Every dish we ordered was bursting with flavor. The chef is a true artist!" },
  { reviewText: "The steak was cooked to perfection - tender, juicy, and incredibly flavorful." },
  { reviewText: "Fresh ingredients really shine through in every bite. Outstanding food quality!" },
  { reviewText: "The seafood was so fresh it tasted like it came straight from the ocean!" },
  { reviewText: "Perfectly seasoned dishes with beautiful presentation. A culinary masterpiece!" },
  { reviewText: "The dessert was heavenly - rich, not too sweet, just perfect!" },
  { reviewText: "Amazing flavors and incredible attention to detail in every dish." },
  { reviewText: "The chef's special was outstanding. You can taste the quality ingredients." },
  { reviewText: "Mouth-watering food that exceeded all expectations!" },
  { reviewText: "The curry had the perfect balance of spices. Authentic and delicious!" },
  { reviewText: "Everything tasted fresh and homemade. Real comfort food at its finest." },
  { reviewText: "The pizza had the perfect crust - crispy outside, soft inside. Toppings were generous and tasty!" },
  { reviewText: "Phenomenal taste! Each course was better than the last." },
  { reviewText: "The soup was rich and flavorful with great depth. Clearly made from scratch." },
  { reviewText: "Best burger I've had in years! Juicy patty with fresh vegetables and amazing sauce." },
  { reviewText: "The sushi was incredibly fresh and expertly prepared. Melt-in-your-mouth quality!" },
  { reviewText: "Every ingredient tasted premium. You get what you pay for - excellence!" },
  { reviewText: "The sauce on the main dish was incredible - complex flavors that work perfectly together." },
  { reviewText: "Delicious food from appetizer to dessert. The chef deserves recognition!" },

  // Taste/Food Quality - Negative (5)
  { reviewText: "My meal was cold and tasted like it had been sitting out for hours." },
  { reviewText: "Bland and disappointing. The food lacked any real flavor or seasoning." },
  { reviewText: "Overcooked and dry chicken. Very poor quality for the price." },
  { reviewText: "The vegetables were wilted and the meat was tough. Not worth it." },
  { reviewText: "Tasted like frozen, reheated food. Expected much better quality." },

  // Ambience - Positive (12)
  { reviewText: "Beautiful decor and perfect lighting create such a romantic atmosphere!" },
  { reviewText: "The ambience is elegant yet comfortable. Perfect for a special occasion." },
  { reviewText: "Lovely atmosphere with tasteful music at just the right volume." },
  { reviewText: "The interior design is stunning - modern yet warm and inviting." },
  { reviewText: "Great ambience for a date night. Dim lighting and cozy seating." },
  { reviewText: "The outdoor seating area has a wonderful atmosphere, especially at sunset." },
  { reviewText: "Charming rustic decor that creates a welcoming and relaxed vibe." },
  { reviewText: "Sophisticated ambience that makes you feel like you're dining at a high-end establishment." },
  { reviewText: "The atmosphere is vibrant and energetic without being overwhelming." },
  { reviewText: "Beautiful views and tasteful decor make this place special." },
  { reviewText: "Cozy and intimate setting perfect for conversation and relaxation." },
  { reviewText: "The ambience strikes the perfect balance between casual and upscale." },

  // Ambience - Negative (3)
  { reviewText: "The atmosphere felt cold and uninviting. Harsh lighting and uncomfortable seating." },
  { reviewText: "Outdated decor and poor lighting. The ambience needs a serious upgrade." },
  { reviewText: "Too dark and cramped. The atmosphere was claustrophobic and unpleasant." },

  // Family Suitability - Positive (8)
  { reviewText: "Perfect family restaurant! Kids menu is great and staff is patient with children." },
  { reviewText: "They have high chairs and a play area for kids. Very family-friendly!" },
  { reviewText: "Great place to bring the whole family. Diverse menu with options for all ages." },
  { reviewText: "Family-friendly atmosphere with reasonable portion sizes for kids." },
  { reviewText: "The staff went out of their way to make my children feel welcome." },
  { reviewText: "Spacious seating that accommodates families comfortably. Kids loved it!" },
  { reviewText: "They provided crayons and coloring sheets for the kids. Thoughtful touch!" },
  { reviewText: "Excellent place for family gatherings. They even have a private room for larger groups." },

  // Family Suitability - Negative (2)
  { reviewText: "Not suitable for families with young children. No kids menu and servers seemed irritated by my toddler." },
  { reviewText: "Very adult-oriented atmosphere. Wouldn't bring kids here again." },

  // Noise Levels - Positive (5)
  { reviewText: "Quiet enough to have a conversation without shouting. Perfect noise level." },
  { reviewText: "Despite being busy, the noise level was manageable and comfortable." },
  { reviewText: "Good acoustics - you can hear your dining companions clearly." },
  { reviewText: "Peaceful atmosphere, not too loud or too quiet. Just right." },
  { reviewText: "The background music was pleasant and didn't overpower conversation." },

  // Noise Levels - Negative (5)
  { reviewText: "Extremely loud! Couldn't hear my friend across the table. Gave me a headache." },
  { reviewText: "The noise level was unbearable. Music was too loud and the place was chaotic." },
  { reviewText: "Way too noisy for a pleasant dining experience. Very uncomfortable." },
  { reviewText: "Terrible acoustics - sound echoes and amplifies. Couldn't wait to leave." },
  { reviewText: "The kitchen noise and loud conversations made it impossible to enjoy our meal." },

  // Pricing - Positive (6)
  { reviewText: "Great value for money! Generous portions at reasonable prices." },
  { reviewText: "The prices are fair given the quality of food and service." },
  { reviewText: "Excellent bang for your buck. Left satisfied without breaking the bank." },
  { reviewText: "Affordable prices with daily specials that are a great deal." },
  { reviewText: "Quality food at reasonable prices. Will definitely return!" },
  { reviewText: "The lunch special is an amazing value - delicious food at a bargain!" },

  // Pricing - Negative (9)
  { reviewText: "Outrageously expensive for what you get. Not worth the price at all." },
  { reviewText: "Highway robbery! $30 for a tiny portion. Completely overpriced." },
  { reviewText: "The prices are ridiculous considering the mediocre food quality." },
  { reviewText: "Way too expensive. You're paying for the location, not the food." },
  { reviewText: "Overpriced drinks and small portions. Won't be returning." },
  { reviewText: "Hidden charges and expensive add-ons. The bill was a shock!" },
  { reviewText: "Not budget-friendly at all. Expected better value for these prices." },
  { reviewText: "The portions are tiny for the price charged. Total rip-off!" },
  { reviewText: "Premium prices but certainly not premium quality. Very disappointing." },

  // Mixed/General Reviews (5)
  { reviewText: "Decent restaurant overall. Nothing spectacular but nothing terrible either." },
  { reviewText: "Had a nice time celebrating our anniversary here. Food was good, service was adequate." },
  { reviewText: "Stopped by for lunch. It's a solid choice in the neighborhood." },
  { reviewText: "My first visit was great! Looking forward to coming back and trying more dishes." },
  { reviewText: "Enjoyed our meal here. Would recommend to friends visiting the area." },
];

/**
 * Seed the DynamoDB table with 100 reviews
 */
async function seedReviews() {
  console.log('Starting to seed reviews...');
  console.log(`Table name: ${TABLE_NAME}`);
  console.log(`Total reviews to insert: ${reviews.length}`);

  const reviewItems = reviews.map(review => ({
    reviewId: uuidv4(),
    reviewText: review.reviewText,
  }));

  try {
    // Batch write in chunks of 25 (DynamoDB limit)
    const BATCH_SIZE = 25;
    let successCount = 0;

    for (let i = 0; i < reviewItems.length; i += BATCH_SIZE) {
      const batch = reviewItems.slice(i, i + BATCH_SIZE);
      
      const params = {
        RequestItems: {
          [TABLE_NAME]: batch.map(item => ({
            PutRequest: {
              Item: item,
            },
          })),
        },
      };

      await dynamoDB.batchWrite(params).promise();
      successCount += batch.length;
      console.log(`Progress: ${successCount}/${reviewItems.length} reviews inserted`);
    }

    console.log('\n✅ Successfully seeded all 100 reviews!');
    console.log('\nReview distribution:');
    console.log('- Staff behavior: 20 reviews (15 positive, 5 negative)');
    console.log('- Cleanliness: 15 reviews (10 positive, 5 negative)');
    console.log('- Taste/Food quality: 25 reviews (20 positive, 5 negative)');
    console.log('- Ambience: 15 reviews (12 positive, 3 negative)');
    console.log('- Family suitability: 10 reviews (8 positive, 2 negative)');
    console.log('- Noise levels: 10 reviews (5 positive, 5 negative)');
    console.log('- Pricing: 15 reviews (6 positive, 9 negative)');
    console.log('- Mixed/General: 5 reviews');

  } catch (error) {
    console.error('❌ Error seeding reviews:', error);
    throw error;
  }
}

// Run the seed function
if (require.main === module) {
  seedReviews()
    .then(() => {
      console.log('\n✅ Seed script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Seed script failed:', error);
      process.exit(1);
    });
}

module.exports = { seedReviews, reviews };


