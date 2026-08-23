import axios from "axios";
import React, { useEffect, useState } from "react";

const About = () => {
  const [user, setUser] = useState({});
  useEffect(() => {
    const getMyprofile = async () => {
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/user/portfolio/me`,
        { withCredentials: true },
      );
      setUser(data.user);
    };
    getMyprofile();
  }, []);

  return (
    <>
      <div className="w-full flex flex-col overflow-x-hidden">
        <div className="relative">
          <h1 className="flex gap-4 items-center text-[2rem] sm:text-[2.75rem] md:text-[3rem] lg:text-[3.8rem] leading-[56px] md:leading-[67px] lg:leading-[90px] tracking-[15px] mx-auto w-fit font-extrabold">
            ABOUT
            <span className="text-tubeLight-effect font-extrabold"> ME </span>
          </h1>
        </div>
        <div className="grid md:grid-cols-2 my-8 sm:my-20 gap-14">
          <div className="flex justify-center items-center">
            <img
              src={user.avatar && user.avatar.url}
              alt={user.fullName || ""}
              className="bg-white p-2 sm:p-4  h-[240px] sm:h-[340px] md:h-[350px] lg:h-[450px]"
            />
          </div>
          <div className="flex justify-center flex-col tracking-[1px] text-xl gap-5">
            <p>
              Hi, I'm Pranjal Ajmera, a Computer Science student passionate about building clean, user-friendly, and practical web applications. I enjoy turning ideas into real projects while continuously improving my development skills.
            </p>
            <p>
             My primary focus is Full-Stack Web Development using the MERN Stack, and I also enjoy working with React, JavaScript, and modern UI design. 
            </p>
          </div>
        </div>
        <p className="tracking-[1px]" text-xl>
          My goal is to grow into a skilled software developer by continuously learning, building, and challenging myself.
        </p>
      </div>
    </>
  );
};

export default About;
