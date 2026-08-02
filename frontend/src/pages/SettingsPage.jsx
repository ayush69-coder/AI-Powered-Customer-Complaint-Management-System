import { useState } from 'react';
import { Save, Key, Database, Bell, Shield } from 'lucide-react';
import { toast } from 'react-toastify';

function SettingsPage() {
  const [settings, setSettings] = useState({
    groq_api_key: '',
    database_url: 'postgresql://postgres:postgres@localhost:5432/complaint_db',
    notifications_enabled: true,
    auto_ai_analysis: true,
    email_alerts: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    toast.success('Settings saved successfully');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure system preferences and integrations
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* AI Configuration */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Key size={20} className="text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              AI Configuration
            </h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Groq API Key
              </label>
              <input
                type="password"
                name="groq_api_key"
                value={settings.groq_api_key}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your Groq API key"
              />
              <p className="text-xs text-gray-500 mt-1">
                Required for AI-powered complaint analysis
              </p>
            </div>
          </div>
        </div>

        {/* Database Configuration */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Database size={20} className="text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Database Configuration
            </h2>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Database URL
            </label>
            <input
              type="text"
              name="database_url"
              value={settings.database_url}
              onChange={handleChange}
              className="input-field font-mono text-sm"
              placeholder="postgresql://user:pass@localhost:5432/dbname"
            />
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 rounded-lg">
              <Bell size={20} className="text-green-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Notifications
            </h2>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Auto AI Analysis
                </p>
                <p className="text-xs text-gray-500">
                  Automatically run AI analysis on new complaints
                </p>
              </div>
              <input
                type="checkbox"
                name="auto_ai_analysis"
                checked={settings.auto_ai_analysis}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
            </label>
            <label className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Email Alerts
                </p>
                <p className="text-xs text-gray-500">
                  Receive email notifications for high-risk complaints
                </p>
              </div>
              <input
                type="checkbox"
                name="email_alerts"
                checked={settings.email_alerts}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
            </label>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-50 rounded-lg">
              <Shield size={20} className="text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Security
            </h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Session Timeout (minutes)
              </label>
              <input
                type="number"
                name="session_timeout"
                defaultValue={30}
                className="input-field w-32"
                min={5}
                max={480}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="btn-primary flex items-center gap-2 px-6"
          >
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export default SettingsPage;
