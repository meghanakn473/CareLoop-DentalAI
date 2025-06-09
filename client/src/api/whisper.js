// Example API call to your backend that uses Whisper to transcribe audio
// This should be called when online and you want to transcribe stored audios

export async function transcribeAudio(audioBlob) {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.wav');

  const response = await fetch('/api/whisper/transcribe', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to transcribe audio');
  }

  const data = await response.json();
  return data.transcript; // Assuming backend returns { transcript: "..." }
}
