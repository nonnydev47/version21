// uploadSupabase.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

export const uploadFile = async (file: File, supabase: any): Promise<string> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    // This now uses the VIP client passed from your UI
    const { error: uploadError } = await supabase.storage
      .from('market-black')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('market-black')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('uploadFile failed:', err);
    throw err;
  }
};