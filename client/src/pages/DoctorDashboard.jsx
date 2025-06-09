import React, { useState } from 'react';
import DoctorVoice from './DoctorVoice';

const DoctorDashboard = () => {
  const [showVoiceTool, setShowVoiceTool] = useState(false);

  const handleVoiceClick = () => {
    setShowVoiceTool(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-100 to-blue-200 p-6">
      {!showVoiceTool ? (
        <div className="w-full max-w-4xl bg-white p-8 rounded-xl shadow-md">
          <h1 className="text-3xl font-bold text-center text-blue-800 mb-6">
            Add New Beneficiary
          </h1>

          <div className="text-center mb-6">
            <button
              onClick={handleVoiceClick}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded"
            >
              Use Doctor's Voice
            </button>
          </div>

          <form className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <input type="text" placeholder="Name" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Phone Number" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Age" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Allergic Information" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Medico" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Images (URLs)" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Tooth Number" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Tooth Condition" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Periodontal Probing Depths" className="border p-2 rounded w-full" />

            <label className="flex items-center space-x-2">
              <input type="checkbox" />
              <span>Bleeding on Probing</span>
            </label>

            <input type="text" placeholder="Plaque Index" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Calculus Index" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Gingival Index" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Oral Cancer Screening Result" className="border p-2 rounded w-full" />
            <input type="text" placeholder="Prescription" className="border p-2 rounded w-full" />

            <label className="flex items-center space-x-2">
              <input type="checkbox" />
              <span>Is Anemic</span>
            </label>

            <input type="text" placeholder="Level" className="border p-2 rounded w-full" />

            {/* Full-width submit button at the end */}
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded font-semibold"
              >
                Add Beneficiary
              </button>
            </div>
          </form>
        </div>
      ) : (
        <DoctorVoice />
      )}
    </div>
  );
};

export default DoctorDashboard;
