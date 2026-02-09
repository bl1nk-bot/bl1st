import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

interface Params {
  params: {
    id: string;
  };
}

export default async function GistEmbedPage({ params }: Params) {
  const gist = await prisma.gist.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          username: true,
        },
      },
    },
  });

  if (!gist || !gist.isPublic) {
    notFound();
  }

  return (
    <div className="p-4 bg-white border rounded-lg shadow-sm font-sans text-sm">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h2 className="font-bold text-gray-900">{gist.title}</h2>
          <p className="text-gray-600 text-xs">by {gist.user?.username || 'Anonymous'}</p>
        </div>
        <div className="text-xs text-gray-500">
          {gist.language}
        </div>
      </div>
      
      <div className="mt-2 overflow-x-auto">
        <pre className="whitespace-pre-wrap break-words bg-gray-50 p-3 rounded text-gray-800 text-xs overflow-x-auto">
          {gist.code}
        </pre>
      </div>
      
      {gist.description && (
        <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600">
          {gist.description}
        </div>
      )}
      
      <div className="mt-2 text-xs text-gray-500">
        View this gist on GistApp: <a 
          href={`/gists/${gist.id}`} 
          className="text-blue-500 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {`/gists/${gist.id}`}
        </a>
      </div>
    </div>
  );
}