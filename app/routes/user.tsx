import { ArrowRight, Edit } from "lucide-react";
import { data, Link } from "react-router";
import { createBrowserClient, createServerClient, POCKETBASE_API_URL } from "~/pocketbase";
import { LinkButton } from "../../components/Button";
import type { Route } from "./+types/user";
import classNames from "classnames";

export function meta({ loaderData }: Route.MetaArgs) {
    const {user} = loaderData;

    return [
        { title: `${user.name} | Postulate` },
        { name: "description", content: "Repositories of open-source knowledge" },
    ];
}

export default function User({loaderData}: Route.ComponentProps) {
    const {user, projects, cookie} = loaderData;
    const pb = createBrowserClient(cookie);
    const thisUser = pb.authStore?.record;
    const isOwner = thisUser && thisUser.id === user.id;

    return (
        <>
            <div className="max-w-4xl mx-auto px-4">
                {isOwner && (
                    <div className="flex items-center mt-3 pb-3 border-b border-neutral-200 mb-12">
                        <span className="text-sm mr-auto text-neutral-500">Welcome to your Postulate profile</span>
                        <Link to={`/@${user.username}/edit`} className="-mr-2 px-2 py-1 rounded hover:bg-neutral-100 font-medium text-sm flex items-center gap-x-2 text-neutral-500">
                            <Edit size={14}/>
                            Edit
                        </Link>
                    </div>
                )}
                <div className="flex flex-col items-center my-8">
                    <ProfilePic user={user} className="w-16 h-16 rounded-full object-cover"/>
                </div>    
                <h1 className="text-neutral-700 text-2xl font-bold mt-8 mb-2 leading-none text-center">{user.name}</h1>
                {/* <div className="text-neutral-500 text-xl leading-none text-center"><span>@{user.username}</span></div> */}
                <div className="text-neutral-500 text-xl leading-none text-center"><span>Repositories of open-source knowledge</span></div>
                <div className="flex items-center mt-16">
                    <h3 className="text-neutral-700 font-medium">Projects</h3>
                    {isOwner && (
                        <LinkButton className="ml-auto" small={true} to={`/@${user.username}/projects/new`}>+ New project</LinkButton>
                    )}
                </div>
                {projects.items.length ? (
                    <div className="grid sm:grid-cols-3 md:grid-cols-4 mt-4 gap-3">
                        {projects.items.sort((a, b) => +new Date(b.created) - +new Date(a.created)).map(project => (
                            <Link to={`/@${user.username}/${project.slug}`} key={project.id} className="border rounded border-neutral-300 p-4 hover:bg-neutral-50 bg-white transition">
                                <h3 className="font-bold text-neutral-700">{project.name}</h3>
                                <div className="text-sm text-neutral-500"><span>{project.description}</span></div>
                            </Link>
                        ))}
                        <Link to={`/@${user.username}/projects`} className="flex items-center justify-center px-4 min-h-16 rounded hover:bg-neutral-50 bg-white transition font-medium text-neutral-500 gap-2">
                            <span>All projects ({projects.totalItems})</span>
                            <ArrowRight size={16}/>
                        </Link>
                    </div>
                ) : (
                    <div className="my-4"><span className="text-neutral-500">No projects yet</span></div>
                )}
            </div>
        </>
    )
}

export async function loader({request, params}: Route.LoaderArgs) {
    const username = params.username;

    // check that it starts with @
    if (username.slice(0, 1) !== "@") throw data({message: "Invalid username", status: 404});
    const trueUsername = username.slice(1);

    const pb = createServerClient(request.headers.get("Cookie"));
    try {
        const user = await pb.collection("users").getFirstListItem(`username="${trueUsername}"`);
        const projects = await pb.collection("projects").getList(1, 7, {filter: `parent="${user.id}"`});
        if (!user) throw data({message: "User not found", status: 404});
        return data({user: user, projects: projects, cookie: pb.authStore.exportToCookie()});
    } catch (e) {
        throw data({message: e, status: 404});
    }

}

export function ProfilePic({user, className}: {user: any, className?: string}) {
    return (
        <img src={user.avatar ? `${POCKETBASE_API_URL}/api/files/users/${user.id}/${user.avatar}` : "/logo.svg"} alt={`Profile picture of ${user.name}`} className={classNames(className)}/>
    )
}