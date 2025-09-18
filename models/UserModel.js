const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const uniqueValidator = require('mongoose-unique-validator');
const Schema = mongoose.Schema;

const UserModelSchema = new Schema({
  firstname: { type: String, default: 'default' },
  lastname: { type: String, default: 'default' },
  age: { type: Number, default: 0 },
  licenseNo: { type: String,  default: '' },

  car_details: {
    make: { type: String, default: 'default' },
    model: { type: String, default: 'default' },
    year: { type: String, default: '0' },
    plateNumber: { type: String, default: 'default' },
  },
  username: { type: String, required: [true, 'Username is required'], unique: true },
  password: { type: String, required: [true, 'Password is required'] },
  userType: {
    type: String,
    required: [true, 'User type is required'],
    enum: ['Driver', 'Admin', 'Examiner'],
    default: 'Driver',
  },
  // Add appointments field
  appointments: {type: String},
  testType: { type: String, enum: ['G2', 'G'], default: 'G2' },
  comment: { type: String, default: '' },
  result: { type: String, default: null }, 
  examiner: { type: String, default: null }, 
  gresult: { type: String, default: null }, 
  gcomment: { type: String, default: null }, 
  gexaminer: { type: String, default: null }, 
});

// Unique validator plugin
UserModelSchema.plugin(uniqueValidator, { message: '{PATH} already exists' });

// Password hashing
UserModelSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

// Password validation method
UserModelSchema.methods.isPasswordValid = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('UserModel', UserModelSchema);