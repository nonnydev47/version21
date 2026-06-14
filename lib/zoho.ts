const handleConnect = () => {
  const clientId = process.env.NEXT_PUBLIC_ZOHO_CLIENT_ID!;
  const redirectUri = encodeURIComponent(
    'http://localhost:3001/api/auth/callback'
  );
  const scope = 'ZohoBigin.modules.ALL';
  const accessType = 'offline';
  const responseType = 'code';

  const oauthURL = `https://accounts.zoho.com/oauth/v2/auth?scope=${scope}&client_id=${clientId}&response_type=${responseType}&access_type=${accessType}&redirect_uri=${redirectUri}`;

  window.location.href = oauthURL; // redirect to Zoho
};
