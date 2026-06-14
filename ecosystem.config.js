module.exports = {
  apps: [
    {
      name: "version20",
      cwd: "/home/marketblack-admin-test/htdocs/version20",

      script: "pnpm",
      args: "start",
      
      interpreter: "none",

      env: {
        PORT: 3000,
        HOST: "127.0.0.1",
        HOSTNAME: "127.0.0.1",
        NODE_ENV: "production"
      }
    }
  ]
};