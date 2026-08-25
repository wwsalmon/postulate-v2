import { Link } from "react-router";
import { ProfilePic } from "~/routes/user";

export default function ProjectNavbar({project, user}: {project: any, user: any}) {
    return (
        <div className="fixed top-0 left-12 h-13 flex items-center sm:gap-x-1 z-20 text-sm sm:text-base">
            <Link to={`/@${user.username}/${project.slug}`} className="font-medium text-lg px-2 py-1 hover:bg-neutral-100 rounded text-neutral-500 hover:text-neutral-700 transition line-clamp-1">{project.name}</Link>
            <div style={{height: 20, width: 2}} className="bg-neutral-300 hidden sm:block"></div>
            <Link to={`/@${user.username}`} className="hidden sm:flex items-center gap-x-2 font-medium px-2 py-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-700 transition line-clamp-1">
                <ProfilePic user={user} className="w-4.5 h-4.5 rounded-full object-cover"/>
                <span>{user.name}</span>
            </Link>
        </div>
    )
}