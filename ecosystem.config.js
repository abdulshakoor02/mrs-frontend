module.exports = {
  apps: [
    {
      name: "mrs-frontend",
      script: "./node_modules/next/dist/bin/next",
      args: "start -p 7000 --hostname localhost",
      cwd: "/root/apps/mrs-frontend",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        NEXT_PUBLIC_API_URL: "https://mrsapi.wethinkdigital.solutions",
      },
      log_file: "/root/apps/mrs-frontend/logs/combined.log",
      out_file: "/root/apps/mrs-frontend/logs/out.log",
      error_file: "/root/apps/mrs-frontend/logs/error.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      restart_delay: 3000,
      max_restarts: 5,
      min_uptime: "10s",
      watch: false,
      autorestart: true,
    },
  ],
};
