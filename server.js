import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { supabase } from './supabaseClient.js';
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json()); // for JSON bodies
// :mag: Reference object for testing (for rubric)
export const exampleItem = {
  id: 1,
  name: 'Chips',
  description: 'Sour cream & onion',
  rating: 5,
};
// Simple root route
app.get('/', (req, res) => {
  res.send('Supabase REST API is running');
});
/**
POST /items
Insert a row using Supabase
 */
app.post('/items', async (req, res) => {
  const { name, description, rating } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }
  const { data, error } = await supabase
    .from('items')
    .insert([{ name, description, rating }])
    .select()
    .single();
  if (error) {
    console.error('POST /items error:', error);
    return res.status(500).json({ error: error.message });
  }
  return res.status(201).json(data);
});
/**
GET /items
Return all rows
 */
app.get('/items', async (req, res) => {
  const { data, error } = await supabase.from('items').select('*');
  if (error) {
    console.error('GET /items error:', error);
    return res.status(500).json({ error: error.message });
  }
  return res.status(200).json(data);
});
/**
GET /items/:id
Return one row by id
 */
app.get('/items/:id', async (req, res) => {
  const id = Number(req.params.id); if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'id must be a number' });
  }
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('id', id)
    .single();
  if (error) {
    // Supabase returns error when not found
    if (error.code === 'PGRST116' || error.message.includes('No rows')) {
      return res.status(404).json({ error: 'Item not found' });
    }
    console.error('GET /items/:id error:', error);
    return res.status(500).json({ error: error.message });
  }
  return res.status(200).json(data);
});
/**
PUT /items/:id
Update a row
 */
app.put('/items/:id', async (req, res) => {
  const id = Number(req.params.id); const { name, description, rating } = req.body;
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'id must be a number' });
  }
  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (rating !== undefined) updateData.rating = rating;
  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  const { data, error } = await supabase
    .from('items')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    if (error.code === 'PGRST116' || error.message.includes('No rows')) {
      return res.status(404).json({ error: 'Item not found' });
    }
    console.error('PUT /items/:id error:', error);
    return res.status(500).json({ error: error.message });
  }
  return res.status(200).json(data);
});
/**
DELETE /items/:id
Delete a row, return no data with status 200
 */
app.delete('/items/:id', async (req, res) => {
  const id = Number(req.params.id); if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'id must be a number' });
  }
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) {
    console.error('DELETE /items/:id error:', error);
    return res.status(500).json({ error: error.message });
  }
  // Could also send 204, but rubric says "status of 200"
  return res.sendStatus(200);
});
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});










