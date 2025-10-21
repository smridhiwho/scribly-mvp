import { supabase } from '../lib/supabase';
import { categorizeScribble, extractUrls } from './gemini';

export async function createScribble(content, userId) {
  try {
    // Categorize with AI
    const category = await categorizeScribble(content);
    
    // Extract URLs
    const urls = extractUrls(content);
    
    // Insert into database
    const { data, error } = await supabase
      .from('scribbles')
      .insert({
        user_id: userId,
        content: content,
        category: category,
        detected_urls: urls
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
    
  } catch (error) {
    console.error('Create scribble error:', error);
    throw error;
  }
}

export async function getUserScribbles(userId, limit = 100) {
  try {
    const { data, error } = await supabase
      .from('scribbles')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data;
    
  } catch (error) {
    console.error('Fetch scribbles error:', error);
    throw error;
  }
}

export async function getScribblesByCategory(userId, category) {
  try {
    const { data, error } = await supabase
      .from('scribbles')
      .select('*')
      .eq('user_id', userId)
      .eq('category', category)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
    
  } catch (error) {
    console.error('Fetch by category error:', error);
    throw error;
  }
}

export async function deleteScribble(scribbleId) {
  try {
    const { error } = await supabase
      .from('scribbles')
      .delete()
      .eq('id', scribbleId);
    
    if (error) throw error;
    
  } catch (error) {
    console.error('Delete scribble error:', error);
    throw error;
  }
}