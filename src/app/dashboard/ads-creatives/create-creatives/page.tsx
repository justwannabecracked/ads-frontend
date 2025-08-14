import ProtectedRoute from "@/api/protected/ProtectedRoute";
import AdCreationInterface from "./CreateCreative";
import WrapperLayout from "@/components/WrapperLayout";


export default function Page() {
  return (
    // <ProtectedRoute>
        <WrapperLayout>
            <AdCreationInterface />
        </WrapperLayout>
    // </ProtectedRoute>
  )
}
