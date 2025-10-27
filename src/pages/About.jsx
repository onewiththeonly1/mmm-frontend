// filepath: src/pages/About.jsx

import MainLayout from '../components/layout/MainLayout'
import { supabase } from '../lib/supabaseClient'

function About() {
  // Get public URL for the about image
  const { data } = supabase
    .storage
    .from('app-assets')
    .getPublicUrl('about-image.jpg')

  const imageUrl = data?.publicUrl

  return (
    <MainLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-right space-y-6">
          {/* Image */}
          {imageUrl && (
            <div className="flex justify-end mb-8">
              <img 
                src={imageUrl} 
                alt="About" 
                className="max-w-md w-full rounded-lg shadow-2xl border border-gray-800"
              />
            </div>
          )}

          {/* Message */}
          <div className="space-y-2 text-gray-300 text-lg">
            <p>created w/ Love ♥️</p>
            <p>in expression of Gratitude 🙏</p>
            <p className="text-primary font-medium">* little particle 🌻</p>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

export default About