// Demo mode: runs the API on an in-memory MongoDB filled with made-up people, circles and events,
// so the app works with no Atlas account. Data resets every time it starts.
//   npm run demo        (then `npm start` in ../frontend)
// Log in as `alexr` / `Demo!pass123` (or any other username below, same password).
const { MongoMemoryServer } = require('mongodb-memory-server')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')

const PASSWORD = 'Demo!pass123'

const PEOPLE = [
  ['alexr', 'Alex Rivera', 'CS junior, intramural soccer, always hungry.', ['Soccer', 'Coding', 'Food']],
  ['mayac', 'Maya Chen', 'Climbing, coffee and too many group projects.', ['Climbing', 'Coffee', 'Design']],
  ['jordane', 'Jordan Ellis', 'Pickup basketball at the Co-Rec most nights.', ['Basketball', 'Music']],
  ['priyap', 'Priya Patel', 'Chem major. Third floor of the library is home.', ['Chemistry', 'Reading']],
  ['samokafor', 'Sam Okafor', 'Intramural soccer captain.', ['Soccer', 'Travel']],
]

const CIRCLES = [
  ['Intramural Soccer', 'Pickup games and the Friday intramural league. All skill levels.', 'samokafor', false, ['alexr', 'samokafor', 'jordane']],
  ['CS 307 Study Group', 'Weekly study sessions and project help for CS 307.', 'alexr', false, ['alexr', 'mayac', 'priyap']],
  ['Climbing Crew', 'Bouldering at the Co-Rec wall, Tuesday and Thursday nights.', 'mayac', false, ['mayac', 'alexr']],
  ['Late Night Food Runs', 'Finding the best food open after midnight.', 'jordane', false, ['jordane', 'alexr', 'samokafor', 'priyap']],
  ['Board Game Night', 'Catan, Codenames and snacks every Saturday.', 'priyap', false, ['priyap']],
  ['Hackathon Team', 'Looking for teammates for the spring hackathon.', 'mayac', true, ['mayac']],
]

// Days from today to the next of these weekdays (0 is Sunday), so the game is on a Friday whenever the demo starts.
// In UTC, because that's how the app shows event dates.
const daysTo = (...weekdays) => [1, 2, 3, 4, 5, 6, 7].find((d) => weekdays.includes((new Date().getUTCDay() + d) % 7))

const EVENTS = [
  ['Friday League Game', 'Week 6 matchup. Bring a white and a dark shirt.', 'Intramural Soccer', daysTo(5), '6:00 PM', 'Intramural Fields', ['alexr', 'samokafor']],
  ['Midterm Review', 'Going over the practice exam together.', 'CS 307 Study Group', 3, '7:00 PM', 'Lawson 1142', ['alexr', 'mayac', 'priyap']],
  ['Bouldering Night', 'New routes just went up.', 'Climbing Crew', daysTo(2, 4), '8:00 PM', 'Co-Rec Climbing Wall', ['mayac']],
]

// Direct messages: [from, to, text]
const DMS = [
  ['mayac', 'alexr', 'Are you coming to bouldering tonight?'],
  ['alexr', 'mayac', 'Yes! Leaving the library at 7:45'],
  ['mayac', 'alexr', 'Perfect, I will grab us a spot by the new routes'],
  ['alexr', 'mayac', 'Also, want to team up for the hackathon?'],
  ['mayac', 'alexr', 'Already made a circle for it, join when you can'],
]

const MESSAGES = [
  ['samokafor', 'Intramural Soccer', 'Game moved to field 3 this Friday'],
  ['alexr', 'Intramural Soccer', "I'll bring the cones"],
  ['jordane', 'Intramural Soccer', 'Count me in, see you there'],
]

async function seed() {
  const User = require('./models/userModel')
  const Circle = require('./models/circleModel')
  const Event = require('./models/eventModel')
  const Message = require('./models/messageModel')

  const hash = await bcrypt.hash(PASSWORD, 10)
  const users = {}
  for (const [username, , bio, interests] of PEOPLE) {
    users[username] = await User.create({
      email: `${username}@purdue.example`, password: hash, username, bio, interests,
      birthdate: new Date('2003-05-01'), isAdmin: username === 'alexr',
    })
  }
  const byName = (names) => names.map((n) => users[n]._id)
  users.alexr.following = byName(['mayac', 'jordane', 'samokafor'])
  await users.alexr.save()

  const circles = {}
  for (const [title, description, owner, isPrivate, members] of CIRCLES) {
    circles[title] = await Circle.create({ title, description, user_id: String(users[owner]._id), isPrivate, members: byName(members) })
  }
  for (const [title, description, circle, days, time, location, people] of EVENTS) {
    const ev = await Event.create({
      title, description, date: new Date(Date.now() + days * 864e5), time, location,
      participants: byName(people), circle_id: [circles[circle]._id], approved: true,
    })
    circles[circle].approvedEvents.push(ev._id)
    await circles[circle].save()
  }
  // Something for the admin page and the circle owner to review.
  await Event.create({
    title: 'Study Break Pizza', description: 'Pizza after the review session.', date: new Date(Date.now() + 4 * 864e5),
    time: '9:00 PM', location: 'Lawson Commons', participants: [], circle_id: [circles['CS 307 Study Group']._id], approved: false,
  })
  const Report = require('./models/reportModel')
  await Report.create({ user_id: String(users.jordane._id), content: 'Posted the same flyer in every circle I am in.' })

  for (const [from, circle, message] of MESSAGES) {
    // A circle message is stored like the app stores one: keyed by the circle.
    await Message.create({ user: String(users[from]._id), username: from, message, circles: [String(circles[circle]._id)] })
  }
  for (const [from, to, message] of DMS) {
    // A DM is stored like the app stores one: keyed by the recipient, plus the sender.
    await Message.create({ user: String(users[from]._id), username: from, message, circles: [String(users[to]._id), String(users[from]._id)] })
  }
}

;(async () => {
  const mongo = await MongoMemoryServer.create()
  process.env.MONGO_URI = mongo.getUri()
  process.env.SECRET ??= 'demo-only-secret'
  process.env.PORT ??= '4000'
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'CampusCircle' })
  await seed()
  console.log(`Demo data loaded. Log in as alexr / ${PASSWORD}`)
  require('./server')
})()
