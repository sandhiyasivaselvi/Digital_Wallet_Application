const User = require('../models/User.cjs');
const Wallet = require('../models/Wallet.cjs');

const seedDB = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('[Seed] MongoDB database has existing accounts. Skipping seeder.');
      return;
    }

    console.log('[Seed] Database is empty. Seeding initial accounts into MongoDB...');

    const seedUsers = [
      { name: 'John Doe', email: 'john@example.com', phone: '9876543210', password: 'password123' },
      { name: 'Jane Smith', email: 'jane@example.com', phone: '8765432109', password: 'password123' },
      { name: 'Quick Pay Merchant', email: 'merchant@example.com', phone: '7654321098', password: 'password123' }
    ];

    const balances = [12500, 4200, 150000];
    const customIds = ['W-JOHN-777', 'W-JANE-888', 'W-MERCHANT-999'];

    for (let i = 0; i < seedUsers.length; i++) {
      // Create and save User (pre-save hook hashes password123)
      const user = new User(seedUsers[i]);
      await user.save();

      // Create and save Wallet linked to User
      const wallet = new Wallet({
        userId: user._id,
        walletBalance: balances[i],
        walletId: customIds[i]
      });
      await wallet.save();
    }

    console.log('[Seed] Successfully seeded 3 users and wallets into MongoDB.');
  } catch (error) {
    console.error(`[Seed] Database Seeding Error: ${error.message}`);
  }
};

module.exports = seedDB;
