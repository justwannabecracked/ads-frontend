import ProtectedRoute from "@/api/protected/ProtectedRoute";
import AdCreativeDashboard from "./molecules/AdCreativeDashboard";
import WrapperLayout from "@/components/WrapperLayout";


export default function Home() {
  return (
    // <ProtectedRoute>
      <WrapperLayout>
    <main className="min-h-screen bg-white rounded-xl">
      <AdCreativeDashboard />
    </main>
    </WrapperLayout>
    // </ProtectedRoute>

  )
}
