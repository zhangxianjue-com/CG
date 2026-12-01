#include <iostream>
#include <glm/glm.hpp>

int main()
{
    // ① 角度 → 弧度（GLM 三角函数只认弧度）
    float theta = glm::radians(30.0f);   // 30° → 0.5236 弧度

    // ② 计算单位圆上的点 P(cosθ, sinθ)
    glm::vec2 P(glm::cos(theta), glm::sin(theta));
    
    // 输出：vec2(0.866025, 0.500000) 
    std::cout << "P: (" << P.x << ", " << P.y << ")" << std::endl; 

    std::cin.get();  // 等按一下回车再退出
    return 0;
}
