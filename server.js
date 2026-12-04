
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/elitefit';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Successfully'))
  .catch(err => console.error('CRITICAL: MongoDB Connection Error. Ensure your MongoDB instance is running.', err));

// --- SCHEMAS (Strictly Aligned with types.ts) ---

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  isAdmin: { type: Boolean, default: false },
  membershipLevel: { type: String, enum: ['Basic', 'Pro', 'Elite'], default: 'Basic' },
  membershipExpiry: { type: Number, default: () => Date.now() + (30 * 24 * 60 * 60 * 1000) }
});
const User = mongoose.model('User', UserSchema);

const WorkoutSchema = new mongoose.Schema({
  userId: String,
  timestamp: { type: Number, default: Date.now },
  title: String,
  exercises: [{
    name: String,
    sets: String,
    reps: String,
    notes: String
  }],
  tips: [String],
  meta: {
    goal: String,
    split: String,
    intensity: String,
    duration: String
  }
});
const Workout = mongoose.model('Workout', WorkoutSchema);

const NutritionSchema = new mongoose.Schema({
  userId: String,
  timestamp: { type: Number, default: Date.now },
  title: String,
  meals: [{
    name: String,
    time: String,
    ingredients: [String],
    macros: { protein: String, carbs: String, fats: String, calories: String }
  }],
  advice: [String],
  meta: {
    goal: String,
    diet: String,
    calories: String,
    mealStyle: String
  }
});
const Nutrition = mongoose.model('Nutrition', NutritionSchema);

const MetabolicSchema = new mongoose.Schema({
  userId: String,
  timestamp: { type: Number, default: Date.now },
  foodName: String,
  calories: Number,
  macros: {
    protein: Number,
    carbs: Number,
    fats: Number,
    fiber: Number
  },
  micros: [{
    name: String,
    amount: String,
    benefit: String
  }],
  healthScore: Number,
  verdict: String
});
const Metabolic = mongoose.model('Metabolic', MetabolicSchema);

const MealSchema = new mongoose.Schema({
  userId: String,
  timestamp: { type: Number, default: Date.now },
  foodName: String,
  calories: Number,
  macros: {
    protein: Number,
    carbs: Number,
    fats: Number,
    fiber: Number
  },
  weightGrams: Number
});
const Meal = mongoose.model('Meal', MealSchema);

const InquirySchema = new mongoose.Schema({
  userName: String,
  userEmail: String,
  message: String,
  timestamp: { type: Number, default: Date.now },
  status: { type: String, default: 'pending' },
  reply: String
});
const Inquiry = mongoose.model('Inquiry', InquirySchema);

const ScheduleSchema = new mongoose.Schema({
  day: String,
  time: String,
  className: String,
  trainer: String,
  intensity: { type: String, enum: ['Low', 'Medium', 'High'] }
});
const Schedule = mongoose.model('Schedule', ScheduleSchema);

// --- API ENDPOINTS ---

const getByUser = async (Model, req, res) => {
  try {
    const data = await Model.find({ userId: req.params.userId }).sort({ timestamp: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

app.get('/api/users', async (req, res) => res.json(await User.find()));
app.post('/api/users', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { email: req.body.email }, 
      req.body, 
      { upsert: true, new: true, runValidators: true }
    );
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/workouts', async (req, res) => res.json(await Workout.find().sort({ timestamp: -1 })));
app.get('/api/workouts/:userId', (req, res) => getByUser(Workout, req, res));
app.post('/api/workouts', async (req, res) => res.status(201).json(await Workout.create(req.body)));

app.get('/api/nutrition', async (req, res) => res.json(await Nutrition.find().sort({ timestamp: -1 })));
app.get('/api/nutrition/:userId', (req, res) => getByUser(Nutrition, req, res));
app.post('/api/nutrition', async (req, res) => res.status(201).json(await Nutrition.create(req.body)));

app.get('/api/metabolic', async (req, res) => res.json(await Metabolic.find().sort({ timestamp: -1 })));
app.get('/api/metabolic/:userId', (req, res) => getByUser(Metabolic, req, res));
app.post('/api/metabolic', async (req, res) => res.status(201).json(await Metabolic.create(req.body)));

app.get('/api/meals', async (req, res) => res.json(await Meal.find().sort({ timestamp: -1 })));
app.get('/api/meals/:userId', (req, res) => getByUser(Meal, req, res));
app.post('/api/meals', async (req, res) => res.status(201).json(await Meal.create(req.body)));
app.delete('/api/meals/:id', async (req, res) => {
  await Meal.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.get('/api/inquiries', async (req, res) => res.json(await Inquiry.find().sort({ timestamp: -1 })));
app.post('/api/inquiries', async (req, res) => res.status(201).json(await Inquiry.create(req.body)));
app.patch('/api/inquiries/:id', async (req, res) => {
  const updated = await Inquiry.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

app.get('/api/schedule', async (req, res) => res.json(await Schedule.find()));
app.post('/api/schedule', async (req, res) => {
  if (Array.isArray(req.body)) {
    res.json(await Schedule.insertMany(req.body));
  } else {
    res.json(await Schedule.create(req.body));
  }
});

app.listen(PORT, () => console.log(`ELITEFIT Backend is broadcasting on port ${PORT}`));
