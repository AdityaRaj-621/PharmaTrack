
import Sidebar from "./Sidebar";
import Header from "./Header";

function MainLayout({ children, title }) {
  return (
    <div className="min-h-screen bg-obsidian text-white flex">

      <Sidebar />

      <main className="flex-1 min-w-0 p-8">

        <Header title={title} />

        {children}

      </main>

    </div>
  );
}

export default MainLayout;
