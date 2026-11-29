import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";

const categories = [
"All",
"Academic",
"Placements",
"Projects",
"Coding",
"Resources",
"Announcements"];


export function CategoryTabs() {
  return (
    <Tabs defaultValue="All" className="w-full">
      <TabsList className="w-full justify-start bg-transparent border-b border-border rounded-none h-auto p-0 gap-2">
        {categories.map((category) =>
        <TabsTrigger
          key={category}
          value={category}
          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=inactive]:bg-transparent data-[state=inactive]:border data-[state=inactive]:border-border rounded-full px-4 py-1.5">
          
            {category}
          </TabsTrigger>
        )}
      </TabsList>
    </Tabs>);

}