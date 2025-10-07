// Export/Import utilities for encrypted vault data

export async function exportVaultData(items: Array<{
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
}>, cryptoKey: CryptoKey, userEmail: string): Promise<void> {
  try {
    // Create export data structure
    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      userEmail: userEmail,
      itemCount: items.length,
      items: items
    };

    // Convert to JSON and create blob
    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `secure-vault-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export failed:', error);
    throw new Error('Failed to export vault data');
  }
}

export async function importVaultData(file: File): Promise<{
  version: string;
  exportedAt: string;
  userEmail: string;
  itemCount: number;
  items: Array<{
    id?: string;
    title: string;
    username: string;
    password: string;
    url: string;
    notes: string;
  }>;
}> {
  try {
    // Read file
    const text = await file.text();
    const data = JSON.parse(text);
    
    // Validate structure
    if (!data.version || !data.items || !Array.isArray(data.items)) {
      throw new Error('Invalid vault backup file');
    }
    
    // Validate each item has required fields
    for (const item of data.items) {
      if (typeof item.title !== 'string' || 
          typeof item.username !== 'string' || 
          typeof item.password !== 'string') {
        throw new Error('Invalid item structure in backup file');
      }
    }
    
    return data;
  } catch (error) {
    console.error('Import failed:', error);
    throw new Error('Failed to import vault data. Please check the file format.');
  }
}
