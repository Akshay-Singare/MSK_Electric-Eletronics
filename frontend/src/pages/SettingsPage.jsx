import { useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { LoadingSpinner } from '../components/Feedback';
import AdminProfileCard from '../components/settings/AdminProfileCard';
import ChangePasswordCard from '../components/settings/ChangePasswordCard';
import ShopDetailsCard from '../components/settings/ShopDetailsCard';

export default function SettingsPage({ shopSettings, onSettingsSaved, notify }) {
  const [adminProfile, setAdminProfile] = useState(null);
  const [profileKey, setProfileKey] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((profile) => {
        if (active) {
          setAdminProfile(profile);
          setProfileKey((k) => k + 1);
        }
      })
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings (दुकान माहिती व ॲडमिन खाते)</h1>
          <p className="page-subtitle">
            दुकानाचा पत्ता, नंबर, बिल मेसेज, ॲडमिन प्रोफाईल आणि पासवर्ड येथून बदलू शकता — सर्व डेटा थेट डेटाबेसमध्ये सेव्ह होतो.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 820 }}>
        <ShopDetailsCard
          shopSettings={shopSettings}
          onSettingsSaved={onSettingsSaved}
          notify={notify}
        />

        {loadingProfile ? (
          <div className="card">
            <LoadingSpinner label="Loading admin profile..." />
          </div>
        ) : (
          <AdminProfileCard
            key={profileKey}
            initialProfile={adminProfile}
            onProfileUpdated={(updated) => {
              setAdminProfile(updated);
              setProfileKey((k) => k + 1);
            }}
            notify={notify}
          />
        )}

        <ChangePasswordCard notify={notify} />
      </div>
    </div>
  );
}
