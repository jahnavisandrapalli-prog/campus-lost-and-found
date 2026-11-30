require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');
const Notification = require('./models/Notification');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({});
    await Item.deleteMany({});
    await Claim.deleteMany({});
    await Notification.deleteMany({});

    const hashedPassword = await bcrypt.hash('password123', 10);

    const admin = await User.create({
      name: 'Campus Admin',
      email: 'admin@saiuniversity.edu.in',
      password: hashedPassword,
      role: 'admin'
    });

    const student1 = await User.create({
      name: 'Arjun Kumar',
      email: 'arjun@saiuniversity.edu.in',
      password: hashedPassword,
      role: 'student'
    });

    const student2 = await User.create({
      name: 'Priya Sharma',
      email: 'priya@saiuniversity.edu.in',
      password: hashedPassword,
      role: 'student'
    });

    const sampleItems = [
      { title: 'Casio FX-991EX Scientific Calculator', category: 'Electronics', description: 'Black scientific calculator with name sticker on back.', location: 'Main Library 2nd Floor', date: new Date('2026-11-10'), type: 'found', reportedBy: student1._id },
      { title: 'Sai University Student ID Card', category: 'ID Cards & Wallets', description: 'B.Tech CSE ID card with blue lanyard.', location: 'Cafeteria Block A', date: new Date('2026-11-11'), type: 'found', reportedBy: student2._id },
      { title: 'Apple AirPods Pro Case', category: 'Electronics', description: 'White charging case with minor scratch on lid.', location: 'Auditorium Lobby', date: new Date('2026-11-12'), type: 'lost', reportedBy: student1._id },
      { title: 'Data Structures & Algorithms Textbook', category: 'Books & Notes', description: 'Hardcover textbook with handwritten sticky notes.', location: 'Academic Block Room 204', date: new Date('2026-11-12'), type: 'lost', reportedBy: student2._id },
      { title: 'Blue Milton Thermosteel Bottle', category: 'Accessories', description: '1-liter insulated blue water bottle.', location: 'Sports Complex', date: new Date('2026-11-13'), type: 'found', reportedBy: student1._id },
      { title: 'Black Dell Laptop Charger (65W)', category: 'Electronics', description: 'USB-C laptop adapter left near power socket.', location: 'Computer Lab 3', date: new Date('2026-11-14'), type: 'found', reportedBy: admin._id },
      { title: 'Navy Blue Hoodie (Size L)', category: 'Clothing', description: 'Cotton zip-up hoodie left on bench.', location: 'Hostel Courtyard', date: new Date('2026-11-14'), type: 'lost', reportedBy: student2._id },
      { title: 'Brown Leather Wallet', category: 'ID Cards & Wallets', description: 'Contains metro card and library slip, no cash.', location: 'Main Gate Security', date: new Date('2026-11-15'), type: 'found', reportedBy: admin._id },
      { title: 'Spiral Notebook - Web Tech Notes', category: 'Books & Notes', description: 'Red cover notebook with Express.js diagrams.', location: 'Seminar Hall 1', date: new Date('2026-11-16'), type: 'lost', reportedBy: student1._id },
      { title: 'Silver Titan Analog Watch', category: 'Accessories', description: 'Metal strap watch found near washroom sink.', location: 'Academic Block Ground Floor', date: new Date('2026-11-16'), type: 'found', reportedBy: student2._id },
      { title: 'Logitech Wireless Mouse', category: 'Electronics', description: 'Dark grey M235 wireless mouse.', location: 'Library Reading Room', date: new Date('2026-11-17'), type: 'found', reportedBy: student1._id },
      { title: 'Bunch of 3 Keys with Red Keychain', category: 'Other', description: 'Room key and locker key on a red tag.', location: 'Bus Bay', date: new Date('2026-11-18'), type: 'found', reportedBy: admin._id }
    ];

    const createdItems = await Item.insertMany(sampleItems);

    // Seed 1 sample notification
    await Notification.create({
      user: student1._id,
      message: 'Welcome to the Sai University Campus Lost & Found Portal!',
      relatedItem: createdItems[0]._id
    });

    console.log('Database seeded with 12 items and 3 users successfully!');
    console.log('Admin Login: admin@saiuniversity.edu.in / password123');
    console.log('Student Login: arjun@saiuniversity.edu.in / password123');
    process.exit();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
