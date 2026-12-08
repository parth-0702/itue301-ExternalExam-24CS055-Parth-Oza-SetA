const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');
const { randomUUID } = require('node:crypto');
const { Customer, Hub, Parcel, FLOW } = require('./models');
const authGuard = require('./middleware/authGuard');
const authorize = require('./middleware/authorize');
const validateParcel = require('./middleware/validateParcel');
const parcelEvents = require('./events/parcelEvents');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const hubKey = 'hubs:all';
let hubVersion = 0;

function publicCustomer(customer) {
  return { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role };
}

function fail(res, code, message) {
  return res.status(code).json({ success: false, message });
}

router.post('/auth/register', async function (req, res) {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
    return fail(res, 400, 'Enter a password between 1 and 72 bytes.');
  }

  const hash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });
  res.status(201).json({ customer: publicCustomer(customer) });
});

router.post('/auth/login', async function (req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
    return fail(res, 400, 'Enter an email and password of up to 72 bytes.');
  }

  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return fail(res, 401, 'Email or password is incorrect.');
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ customer: publicCustomer(customer), token, role: customer.role });
});

router.get('/hubs', async function (req, res) {
  const cached = cache.get(hubKey);
  if (cached !== undefined) return res.set('X-Cache', 'HIT').json(cached);

  const version = hubVersion;
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  if (version === hubVersion) cache.set(hubKey, hubs);
  res.set('X-Cache', 'MISS').json(hubs);
});

router.patch('/hubs/:id', authGuard, authorize('agent'), async function (req, res) {
  const hub = await Hub.findByIdAndUpdate(req.params.id, [
    { $set: { isOperational: { $not: ['$isOperational'] } } }
  ], { new: true });
  if (!hub) return fail(res, 404, 'Hub not found.');

  hubVersion++;
  cache.del(hubKey);
  res.json(hub);
});

router.post('/parcels', authGuard, authorize('customer'), validateParcel, async function (req, res) {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) return fail(res, 400, 'Choose an operational origin hub.');

  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) return fail(res, 401, 'Customer account is unavailable.');

  const multiplier = serviceType === 'express' ? 1.5 : 1;
  const charge = Math.round((50 + 20 * weightKg) * multiplier);
  const parcel = await Parcel.create({
    trackingId: 'SP' + randomUUID().replaceAll('-', '').toUpperCase(),
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
  });

  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer.email
  });
  res.status(201).json(parcel);
});

router.get('/parcels/my', authGuard, authorize('customer'), async function (req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  res.json(parcels);
});

function findParcel(id) {
  // The card supplies a tracking ID. Postman can also use the MongoDB ID.
  if (/^SP[0-9A-F]{32}$/.test(id)) return Parcel.findOne({ trackingId: id });
  return Parcel.findById(id);
}

router.patch('/parcels/:id/cancel', authGuard, async function (req, res) {
  const parcel = await findParcel(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found.');
  if (parcel.customerId.toString() !== req.user.id) {
    return fail(res, 403, 'Only the owner can cancel this parcel.');
  }

  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: 'booked' },
    { status: 'cancelled' },
    { new: true, runValidators: true }
  ).populate('originHubId', 'name city');
  if (!updated) return fail(res, 400, 'Only booked parcels can be cancelled.');
  res.json(updated);
});

router.patch('/parcels/:id/status', authGuard, authorize('agent'), async function (req, res) {
  const parcel = await findParcel(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found.');

  const current = FLOW.indexOf(parcel.status);
  const next = FLOW[current + 1];
  const { status } = req.body || {};
  if (current < 0 || !next || status !== next) {
    return fail(res, 400, 'Choose the next status in the delivery order.');
  }

  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: parcel.status },
    { status },
    { new: true, runValidators: true }
  );
  if (!updated) return fail(res, 400, 'The parcel status changed. Check it and try again.');
  res.json(updated);
});

module.exports = router;
