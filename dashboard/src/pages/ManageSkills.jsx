import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  clearAllSkillSliceErrors,
  deleteSkill,
  getAllSkills,
  resetSkillSlice,
  updateSkill,
} from "@/store/slices/skillSlice";
import { Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const ManageSkills = () => {
  const { loading, skills, error, message } = useSelector(
    (state) => state.skill,
  );

  const dispatch = useDispatch();

  const [newProficiency, setNewProficiency] = useState(1);

  const handleInputChange = (proficiency) => {
    setNewProficiency(proficiency);
  };

  const handleUpdateSkill = (id) => {
    dispatch(updateSkill(id, newProficiency));
  };

  const handleDeleteSkill = (id) => {
    dispatch(deleteSkill(id));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllSkillSliceErrors());
    }

    if (message) {
      toast.success(message);
      dispatch(resetSkillSlice());
      dispatch(getAllSkills());
    }
  }, [dispatch, loading, error, message]);

  return (
    <>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <Card>
          <CardHeader className="flex gap-4 sm:justify-between sm:flex-row sm:items-center">
            <CardTitle> Manage Your Skills </CardTitle>
            <Link to={"/"}>
              <Button className="w-fit"> Return to Dashboard </Button>
            </Link>
          </CardHeader>

          <CardContent className="grid sm:grid-cols-2 gap-4">
            {skills && skills.length > 0 ? (
              skills.map((element) => {
                return (
              
                  <Card key={element._id}>
                    <CardHeader className="flex flex-row  items-center justify-between ">
                      <CardTitle className="text-2xl font-bold">
                      {element.title}
                      </CardTitle>
                     
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Trash2
                              onClick={() => handleDeleteSkill(element._id)}
                              className="h-5 w-5 hover:text-red-500"
                            />
                          </TooltipTrigger>
                          <TooltipContent side="right" style={{ color: "red" }}>
                            Delete
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </CardHeader>

                    <CardFooter>
                      <Label className="text-1xl mr-2"> Proficiency </Label>
                      <Input
                        type="number"
                        defaultValue={element.proficiency}
                        onChange={(e) => handleInputChange(e.target.value)}
                        onBlur={() => handleUpdateSkill(element._id)}
                      />
                    </CardFooter>
                  </Card>
                   
                );
              })
            ) : (
              <CardTitle className="text-2xl overflow-y-hidden">
                {" "}
                You have not added any skill.{" "}
              </CardTitle>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default ManageSkills;
